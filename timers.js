import {box,grad,dot,txt,c,proportional} from './display'
import {model,screenHeight as H,iosMajor as ios} from './models'
import {liquid,glass} from './glass'

const classic=ios<7,dark=ios>=10,multi=ios>=17
const bg=classic?'#c9ced6':dark?'#000':'#fff',ink=dark?'white':'#151515'
const orange='#ff9f0a',key='clockTimers:'+model
const pad=n=>String(n).padStart(2,'0')
function duration(ms){
 const s=Math.ceil(Math.max(0,ms)/1000)
 return (s>=3600?pad(Math.floor(s/3600))+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)
}
export function createTimers({target,btn,green,red,notify}){
 let timers=[],seconds=60,adding=false,index=0,sound='Sonar'
 try{
  const state=JSON.parse(localStorage[key])
  if(Array.isArray(state.timers)){timers=state.timers;seconds=state.seconds;sound=state.sound}
 }catch{}
 function save(){try{localStorage[key]=JSON.stringify({timers,seconds,sound})}catch{}}
 function start(){
  if(!seconds)return notify('Choose a duration')
  timers.push({total:seconds*1000,due:Date.now()+seconds*1000,sound})
  index=timers.length-1;adding=false;save()
 }
 function tick(now,available){
  const expired=timers.find(t=>t.due&&now>=t.due)
  if(!expired||!available)return
  timers.splice(timers.indexOf(expired),1)
  index=Math.min(index,Math.max(0,timers.length-1));save()
  return expired
 }
 function turn(column,steps){
  const unit=[3600,60,1][column],limit=column?60:24
  const n=Math.floor(seconds/unit)%limit
  seconds+=(((n+steps)%limit+limit)%limit-n)*unit
  save()
 }
 const mid=H===480?159:195
 function swipe(start,end){
  if(timers.length&&!adding||Math.abs(start.y-mid)>84||end.y===undefined)return
  const step=Math.trunc((start.y-end.y)/26)
  turn(Math.min(2,Math.floor(start.x*3/320)),step-(start.timerStep||0));start.timerStep=step
 }
 function wheels(){
  if(classic)box(6,mid-86,308,172,grad(mid-86,172,'#474951','#ddd','white','#ddd','#494953'),9)
  box(10,mid-16,300,32,classic?'#6487bd66':dark?'#29292c':'#eeeef0',7)
  ;['hours','min','sec'].forEach((unit,i)=>{
   const x=54+i*106,n=Math.floor(seconds/[3600,60,1][i])%(i?60:24),limit=i?60:24
   for(let j=-2;j<=2;j++){
    const y=mid+j*31
    txt((n+j+limit)%limit,x-4,y,21-Math.abs(j)*2,j?Math.abs(j)===1?'#888':'#7778':ink,classic?600:400,'right')
   }
   txt(unit,x+2,mid,14,ink,600,'left')
   for(const sign of [-1,1])target(i*106,mid+(sign<0?-82:0),106,82,()=>turn(i,sign))
  })
  const y=mid+99
  box(12,y,296,44,dark?'#1c1c1e':'#f6f6fa',10)
  txt('When Timer Ends',24,y+22,15,ink,500,'left')
  txt(sound+'  ›',295,y+22,14,'#87878b',400,'right')
  target(12,y,296,44,()=>{
   const options=['Sonar','Xylophone','Alarm','Marimba']
   sound=options[(options.indexOf(sound)+1)%options.length];save()
  })
 }
 function button(x,label,fn,color){
  const y=H-111
  if(classic)return btn(x-63,y-23,126,46,label,fn,color==='green'?green:red,18)
  const fill=color==='green'?(dark?'#30d158':'#168942'):color==='gray'?'#99999e':orange
  dot(x,y,36,fill+'44');dot(x,y,34,bg);dot(x,y,32,fill+'32')
  txt(label,x,y,14,color==='gray'?ink:fill,500)
  target(x-38,y-38,76,76,fn)
 }
 function draw(){
  box(0,65,320,H-114,bg)
  const active=timers[index]
  if(!active||adding){
   wheels()
   button(65,'Cancel',()=>{if(adding)adding=false;else seconds=0;save()},'gray')
   button(255,'Start',start,'green')
   return
  }
  const left=active.due?Math.max(0,active.due-Date.now()):active.left
  const y=(H-110)/2,r=Math.min(121,y-78)
  proportional(160,()=>{
   c.save();c.lineWidth=6;c.lineCap='round'
   for(const [fraction,color] of [[1,'#8884'],[left/active.total,orange]]){
    c.beginPath();c.arc(160,y,r,-Math.PI/2,2*Math.PI*fraction-Math.PI/2);c.strokeStyle=color;c.stroke()
   }
   c.restore()
  })
  txt(duration(left),160,y,47,ink,300,'center',r*1.8)
  txt(active.due?new Date(active.due).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Paused',160,y+43,14,'#888')
  if(multi){
   if(liquid)glass(264,27,40,32,16,'#303035ee')
   txt('+',284,42,24,orange)
   target(254,21,66,44,()=>adding=true)
   if(timers.length>1){
    txt('‹       '+(index+1)+' of '+timers.length+'       ›',160,y+r+25,16,orange)
    for(const dir of [-1,1])target(dir<0?60:160,y+r+6,100,40,()=>index=(index+timers.length+dir)%timers.length)
   }
  }
  button(65,'Cancel',()=>{timers.splice(index,1);index=Math.max(0,index-1);save()},'gray')
  button(255,active.due?'Pause':'Resume',()=>{
   if(active.due){active.left=Math.max(0,active.due-Date.now());active.due=0}
   else active.due=Date.now()+active.left
   save()
  },active.due?'orange':'green')
 }
 return {draw,swipe,tick}
}

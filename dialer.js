import {c,box,dot,txt,path,line,grad,proportional} from './display'
import {screenHeight as H,iosMajor as ios,notch} from './models'
import {glass,liquid} from './glass'

const classic=ios<=6,six=ios===6,blue='#007aff',black='#101015'
const letters=['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+','']
const tabs=['Favorites','Recents','Contacts','Keypad','Voicemail']
const bottom=H-(liquid?74:notch?66:49)
function glyph(x,y,paint){
 proportional(x,()=>{c.save();c.translate(x,y);paint();c.restore()})
}
function receiver(x,y){
 glyph(x,y,()=>path('M-13 -9Q-9 -17 -6 -12L-3 -6Q-2 -4 -6 -2Q-4 3 2 6Q4 2 6 3L13 7Q16 10 10 14C2 17 -17 -3 -13 -9','white'))
}
function person(ink){
 dot(0,-4,5.8,ink)
 path('M-10 10V8Q-10 3 0 3Q10 3 10 8V10Z',ink)
}
function tabIcon(i,ink){
 if(i===0)path('M0 -13L4 -4L14 -4L6 2L9 12L0 6L-9 12L-6 2L-14 -4L-4 -4Z',ink)
 if(i===1){dot(0,0,11,ink);line('M0 -8V0L6 3',classic?'#161619':'white',1.8)}
 if(i===2){person(ink);line('M-12 -12H12V12H-12ZM-14 -6H-10M-14 0H-10M-14 6H-10',ink,1.2)}
 if(i===3)for(let j=0;j<9;j++)dot(j%3*8-8,Math.floor(j/3)*8-8,3.3,ink)
 if(i===4)line('M-9 6a6 6 0 1 1 .01 0H9a6 6 0 1 1 .01 0',ink,2.6)
}
function tabBar(selected,target,choose){
 const y=bottom
 if(liquid)glass(10,y,300,54,27,'#fafafaf5')
 else box(0,y,320,H-y,classic?grad(y,49,'#444','#222','#030303','#080808'):'#fafafa')
 if(!liquid)box(0,y,320,.6,classic?'#777':'#ccc')
 tabs.forEach((label,i)=>{
  const active=selected===i,x=liquid?40+i*60:32+i*64
  const ink=active?classic?'#42caff':blue:classic?'#aaa':'#88888e'
  if(active&&(classic||liquid))box(x-29,y+3,58,liquid?48:43,classic?'#ffffff21':'#e8e8ed',liquid?24:5)
  glyph(x,y+(liquid?20:17),()=>tabIcon(i,ink))
  txt(label,x,y+(liquid?40:38),9.5,active&&classic?'white':ink,classic||liquid?600:400)
  target(x-(liquid?30:32),y,liquid?60:64,liquid?54:49,()=>choose(i))
 })
}
export function createDialer({target,tone,contacts,bar,row,change,start,add}){
 let selected=3
 const recent=[]
 function reset(){selected=3}
 function draw(value,showContacts){
  const choose=i=>{selected=i===2?3:i;showContacts(i===2)}
  const nav=()=>tabBar(selected,target,choose)
  if(selected!==3){
   box(0,20,320,H-20,'white')
   bar(tabs[selected])
   const list=selected===0?contacts.slice(0,3).map(p=>p.name):selected===1?recent:[]
   if(!list.length)txt(selected===1?'No Recents':'No Voicemail',160,H/2,20,'#888',400)
   list.forEach((name,i)=>row(65+i*54,name,contacts.find(p=>p.name===name)?.phone||'Outgoing call',()=>call(name),54))
   nav();return
  }
  function call(number){
   if(!number){if(recent.length)change(recent[0]);return}
   recent.unshift(number);recent.length=Math.min(6,recent.length)
   reset();start(number)
  }
  const control=bottom-(six?63:56),top=six?110:94
  const stride=Math.min(81,(bottom-110)/5),cy=bottom-stride*.64
  const ink=classic&&!six?'white':black
  if(classic){
   box(0,20,320,bottom-20,'#10151c')
   box(0,20,320,top-20,grad(20,top-20,six?'#435469':'#152b49',six?'#8393a6':'#476388'))
   box(0,20,320,(top-20)/2,'#ffffff10')
  }else box(0,0,320,H,'white')
  const match=ios>=18&&value.length>=2&&/^\d+$/.test(value)&&contacts.find(p=>
   p.phone?.replace(/\D/g,'').startsWith(value)||[...p.name.toUpperCase()].map(l=>letters.findIndex(s=>s.includes(l))+1).join('').startsWith(value))
  const formatted=/^\d{10}$/.test(value)?value.replace(/^(\d{3})(\d{3})(\d{4})$/,'($1) $2-$3'):value
  txt(formatted,160,classic?(top+20)/2:cy-4*stride-81,classic?35:32,classic?'white':black,classic&&!six?600:400,'center',296)
  if(!classic&&value){
   const y=cy-4*stride-52
   txt(match?match.name:ios>=11?'Add Number':'Add to Contacts',160,y,14,blue,400)
   target(60,y-16,200,32,()=>match?call(match.name):add(value))
  }
  ;[...'123456789*0#'].forEach((n,j)=>{
   const col=j%3,r=Math.floor(j/3),h=(control-top)/4
   const x=classic?(col+.5)*320/3:160+(col-1)*85,y=classic?top+(r+.5)*h:cy-(4-r)*stride
   if(classic){
    const left=col*320/3,t=top+r*h
    box(left,t+1,106,h-1,six?grad(t,h,'#fdfdfd','#d8dade'):grad(t,h,'#384358','#222c40','#111928'))
    box(left,t+1,106,1,'#ffffff66')
    if(!six)box(left,t+2,106,h*.46,'#ffffff0d')
   }else{
    dot(x,y,32,ios<=10?ios===7?blue:'#929297':liquid?'#f0f0f2':'#e5e5e9')
    if(ios<=10)dot(x,y,31.2,'white')
   }
   txt(n,x,y+(n==='*'?9:n==='#'?0:-6),n==='*'?44:classic?37:30,ink,classic&&!six?600:ios<11?300:400)
   txt([...letters[j]].join(' '),x,y+(classic?19:15),classic?12:9,ios===7?blue:ink,600)
   const key=()=>{
    if(value.length<24)change(value+n)
    tone([697,770,852,941][r],.16);tone([1209,1336,1477][col],.16)
   }
   if(n==='0'&&!value)key.hold=()=>change('+')
   if(classic)target(col*320/3,top+r*h,320/3,h,key)
   else target(x-35,y-35,70,70,key)
  })
  const y=classic?(control+bottom)/2:cy
  if(classic){
   box(0,control+1,320,bottom-control-1,grad(control,56,'#50555c','#21252b','#090b10'))
   glyph(45,y,()=>{person('white');line('M7 -7H17M12 -12V-2','white',2)})
   target(0,control,88,bottom-control,()=>value?add(value):choose(2))
   box(89,control+4,142,bottom-control-8,grad(control,52,'#95ed7c','#58c842','#149809','#20b413'),7)
   receiver(127,y);txt('Call',182,y,24)
   target(89,control,142,bottom-control,()=>call(value))
  }else if(ios===7){
   box(50,y-23,220,46,'#4cd964',5);txt('Call',160,y,20,'white',400)
   target(50,y-23,220,46,()=>call(value))
  }else{
   dot(160,y,32,ios>=13?'#34c759':'#4cd964');receiver(160,y)
   target(125,y-35,70,70,()=>call(value))
  }
  if(classic||value){
   const x=classic?275:ios===7?295:245
   glyph(x,y,()=>{
    path('M-15 0L-7 -9H11Q14 -9 14 -6V6Q14 9 11 9H-7Z',classic?'white':'#aaaab0')
    line('M-2 -4L6 4M-2 4L6 -4',classic?'#222':'white',1.7)
   })
   const erase=()=>change(value.slice(0,-1))
   erase.hold=()=>change('')
   target(x-(ios===7?24:34),y-26,ios===7?49:68,52,erase)
  }
  nav()
 }
 return {draw,reset}
}

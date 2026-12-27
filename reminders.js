import {box,dot,txt,grad,proportional} from './display'
import {screenHeight as H,iosMajor as ios,notch} from './models'
import {glass,liquid} from './glass'
import {symbol} from './symbols'
import {parseReminder} from './ios5'

const paper=ios<=6,modern=ios>=13,blue='#007aff',gray='#86868b',ink='#171719'
const smart=['Today','Scheduled','All','Flagged','Completed']
const colors=[blue,'#ff3b30','#55565b','#ff9500','#89919b']
const listColors=[blue,'#ff453a','#34ae59','#af52de','#ff9500']
const bottom=H-(notch?44:31),rows=Math.floor((bottom-138)/49)
export function createReminders({items,lists,save,edit,blur,notify,bar,wrap,target,dueLabel}){
 let view,offset,form,item,delay,flag,list,query
 function reset(r){
  view=r?r.list||0:modern?null:0
  form=query='';offset=0
  if(r)offset=Math.floor(filtered(view).indexOf(r)/rows)*rows
 }
 function show(v){view=v;offset=0;form='';blur()}
 function filtered(v){
  if(typeof v==='number')return items.filter(r=>(r.list||0)===v)
  const active=items.filter(r=>!r.done)
  switch(v){
   case 'Today':{
    const midnight=new Date(Date.now());midnight.setHours(24,0,0,0)
    return active.filter(r=>r.due&&r.due<+midnight)
   }
   case 'Scheduled':return active.filter(r=>r.due).sort((a,b)=>a.due-b.due)
   case 'Flagged':return active.filter(r=>r.flag)
   case 'Completed':return items.filter(r=>r.done)
   case 'Search':return items.filter(r=>r.title.toLowerCase().includes(query.toLowerCase()))
   default:return active
  }
 }
 function start(r){
  item=r;delay=r?.due?0:-1;form='reminder';flag=r?!!r.flag:view==='Flagged'
  list=r?.list??(typeof view==='number'?view:0)
  edit(r?.title||'')
 }
 function submit(value){
  if(form==='search'){query=value.trim();show(query?'Search':null);return}
  if(form==='list'){
   if(!value.trim()||lists.includes(value.trim()))return notify('Choose a unique list name')
   lists.push(value.trim());save();show(lists.length-1);return
  }
  if(form!=='reminder')return
  const next=parseReminder(value)
  if(!next.title)return notify('Enter a reminder and a valid time')
  if(delay>0)next.due=Date.now()+delay*60000
  else if(item&&!next.due&&delay===0)next.due=item.due
  else if(!item&&!next.due&&view==='Today')next.due=Date.now()+3600000
  Object.assign(next,{list,flag})
  if(item)Object.assign(item,next,{notified:false,done:false,dismissed:false})
  else items.unshift(next)
  save();show(view===null||filtered(view).includes(item||next)?view:list)
 }
 function editor(value,focus){
  const title=form==='search'?'Search':form==='list'?'New List':item?'Edit Reminder':'New Reminder'
  box(0,20,320,H-20,paper?'#d1d7e3':'#f2f2f7')
  bar(title,'Cancel',()=>{blur();form=''},'Done',()=>submit(value))
  box(12,82,296,90,'white',11)
  wrap(value?value+(focus?'|':''):form==='reminder'?'Title':title,268).slice(-3).forEach((s,j)=>txt(s,24,103+22*j,16,value?ink:gray,400,'left'))
  target(12,82,296,90,()=>edit(value))
  if(form!=='reminder')return
  txt('Remind me',16,193,14,ink,600,'left')
  if(focus){txt('Hide',279,193,14,blue);target(235,173,80,36,blur)}
  const options=item?.due?[0,-1,10,60]:[-1,1,10,60]
  options.forEach((v,j)=>{
   const x=12+j*75
   box(x,212,71,36,v===delay?blue:'white',9)
   txt(v===0?'Keep':v===-1?'None':v+' min',x+35,230,13,v===delay?'white':ink)
   target(x,212,71,36,()=>delay=v)
  })
  txt('You can type “tomorrow at 9 am” in the title.',160,268,12,gray,400)
  if(modern){
   box(12,290,296,86,'white',11)
   txt('List',24,311,15,ink,400,'left');txt(lists[list]+(lists.length>1?'  ›':''),294,311,15,blue,400,'right',215)
   target(12,290,296,43,()=>list=(list+1)%lists.length)
   box(23,333,285,.6,'#ddd')
   txt('Flagged',24,355,15,ink,400,'left')
   box(249,342,45,26,flag?'#34c759':'#ddd',13);dot(flag?281:262,355,11,'white')
   target(12,333,296,43,()=>flag=!flag)
  }
  if(item&&!focus){
   box(12,384,296,43,'white',10);txt('Delete Reminder',160,405,16,'#ff3b30')
   target(12,384,296,43,()=>{items.splice(items.indexOf(item),1);save();show(view)})
  }
 }
 function addButton(){
  if(liquid){
   proportional(280,()=>glass(255,bottom-25,50,50,25,'#007afff5'))
   txt('+',280,bottom,30,'white',400)
   target(248,bottom-30,72,60,()=>start())
  }else{
   dot(24,bottom,10,blue);txt('+',24,bottom,18)
   txt('New Reminder',41,bottom,15,blue,600,'left')
   target(0,bottom-23,174,46,()=>start())
  }
 }
 function dashboard(){
  box(0,20,320,H-20,'#f2f2f7')
  const searchY=liquid?bottom:52
  if(liquid)glass(13,bottom-21,222,42,21,'#ffffffee')
  else box(13,36,294,32,'#e3e3e9',10)
  symbol('search',31,searchY,gray,17);txt('Search',47,searchY,15,gray,400,'left')
  target(12,searchY-20,liquid?220:295,40,()=>{form='search';edit('')})
  const count=ios>=16?5:4,top=liquid?75:84
  smart.slice(0,count).forEach((name,i)=>{
   const x=13+i%2*151,y=top+Math.floor(i/2)*75,color=colors[i],fg=liquid?'white':color
   box(x,y,143,67,liquid?grad(y,67,color+'c9',color):'white',liquid?17:11)
   dot(x+22,y+20,13,liquid?'#ffffff33':color)
   txt([new Date(Date.now()).getDate(),'▦','▤','⚑','✓'][i],x+22,y+20,i?16:12)
   if(i!==4)txt(filtered(name).length,x+131,y+22,24,liquid?fg:ink,700,'right')
   txt(name,x+10,y+50,14,liquid?fg:'#797980',600,'left')
   target(x,y,143,67,()=>show(name))
  })
  const title=top+Math.ceil(count/2)*75+20
  txt('My Lists',18,title,21,ink,700,'left')
  const addY=liquid?46:bottom
  txt('Add List',302,addY,15,blue,500,'right')
  target(212,addY-20,102,40,()=>{form='list';edit('')})
  const size=Math.max(1,Math.floor((bottom-title-61)/45))
  lists.slice(offset,offset+size).forEach((name,j)=>{
   const id=j+offset,y=title+21+45*j
   box(13,y,294,44,'white',10)
   dot(36,y+22,14,listColors[id%5]);txt('☷',36,y+22,18)
   txt(name,60,y+22,15,ink,500,'left',187)
   txt(filtered(id).filter(r=>!r.done).length+'  ›',293,y+22,15,gray,400,'right')
   target(13,y,294,44,()=>show(id))
  })
  if(lists.length>size){
   txt('More  ›',293,title,14,blue,500,'right')
   target(216,title-18,90,36,()=>offset=offset+size<lists.length?offset+size:0)
  }
  addButton()
 }
 function draw(value,focus){
  if(form)return editor(value,focus)
  if(view===null)return dashboard()
  const title=typeof view==='number'?lists[view]:view
  const accent=typeof view==='number'?listColors[view%5]:colors[smart.indexOf(view)]||blue
  const listItems=filtered(view)
  if(paper){
   box(0,20,320,H-20,grad(20,50,'#49484a','#222'))
   for(let y=21;y<H;y+=3)box(0,y,320,1,'#ffffff08')
   box(7,67,306,H-109,'#faf9f3',7)
   for(let y=70;y<H-46;y+=3)box(8,y,304,1,'#82693408')
   box(56,120,1,H-163,'#f19899');box(59,120,1,H-163,'#f9c2c1')
   for(let j=0;j<=rows;j++)box(8,120+j*49,304,1,'#dad9d2')
   ;['List','Date'].forEach((name,i)=>{
    const on=(view==='Scheduled')===!!i
    box(99+i*61,29,61,29,on?grad(29,29,'#fff','#bebebe'):grad(29,29,'#161616','#444'),5)
    txt(name,129+i*61,44,13,on?ink:'white')
    target(97+i*62,23,62,40,()=>show(i?'Scheduled':0))
   })
   txt('☰',27,44,21);target(0,20,62,43,()=>show(view==='Completed'?0:'Completed'))
   txt(title,20,96,25,'#bb323e',500,'left')
   box(271,78,31,31,'#deddd8',4);box(272,79,29,29,'#f7f6f1',4)
   txt('+',287,94,24,gray);target(252,67,60,52,()=>start())
   for(let j=0;j<2;j++)dot(153+j*14,H-20,3,(view==='Completed')===!!j?'white':'#666')
  }else{
   box(0,20,320,H-20,modern?'white':'#38383b')
   if(!modern){
    box(13,38,294,H-65,'#d7d7d7',12);box(6,48,308,H-70,'white',12)
    txt(view==='Completed'?'My List':'Completed',21,67,13,gray,500,'left')
    target(8,47,130,34,()=>show(view==='Completed'?0:'Completed'))
    txt('+',283,93,27,gray);target(245,69,65,50,()=>start())
   }else{
    if(liquid)glass(11,28,74,33,17,'#ffffffee')
    txt('‹ Lists',21,45,16,blue,500,'left');target(0,20,100,46,()=>show(null))
    addButton()
   }
   txt(title,18,98,27,modern?accent:'#ff3b30',700,'left',268)
  }
  if(!listItems.length&&!paper)txt('No Reminders',160,H/2,17,gray,400)
  offset=Math.min(offset,Math.max(0,Math.floor((listItems.length-1)/rows)*rows))
  listItems.slice(offset,offset+rows).forEach((r,j)=>{
   const y=121+j*49,x=paper?68:48
   if(paper){
    box(24,y+15,17,17,'#bbb',2);box(25,y+16,15,15,grad(y+16,15,'#dededb','#fff'),2)
    if(r.done)txt('✓',33,y+21,25,'#444')
    txt('›',293,y+23,23,'#bbb')
   }else{
    dot(26,y+23,10,r.done?accent:'#c6c6ca');dot(26,y+23,8.6,'white')
    if(r.done)dot(26,y+23,6.8,accent)
    box(x,y+48,305-x,.6,'#d8d8dc')
    if(r.flag)txt('⚑',285,y+24,19,'#ff9500')
   }
   txt(r.title,x,y+(r.due?16:24),paper?15:16,r.done?'#999':ink,400,'left',274-x)
   if(r.due)txt(dueLabel(r),x,y+34,12,!r.done&&r.due<Date.now()?'#dc3034':gray,400,'left')
   target(7,y,x-7,49,()=>{r.done=!r.done;r.notified=r.done;r.dismissed=false;save()})
   target(x,y,311-x,49,()=>start(r))
  })
  for(const dir of [-1,1])if(dir===1?offset+rows<listItems.length:offset>0){
   const x=(dir===1?282:215)-(liquid?98:0)
   txt(dir===1?'Next':'Prev',x,bottom,14,paper?'white':blue)
   target(x-30,bottom-20,60,40,()=>offset+=dir*rows)
  }
 }
 return {draw,reset,submit}
}

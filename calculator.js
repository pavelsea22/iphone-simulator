import {box,grad,txt,line} from './display'
import {year,iosMajor,screenHeight as H,notch} from './models'

const classic=year<2013,grid=!classic&&iosMajor<11,modern=iosMajor>=18
const operators={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b,'xʸ':Math.pow}
const unary={'√x':Math.sqrt,'x²':x=>x*x,'1/x':x=>1/x,'π':()=>Math.PI,
 sin:Math.sin,cos:Math.cos,tan:Math.tan,ln:Math.log,log:Math.log10}
function format(s){
 return s.replace(/^-/, '−').replace(/^−?\d+/,n=>n.replace(/\B(?=(\d{3})+(?!\d))/g,','))
}
export function createCalculator(target){
 let value='0',op='',waiting=false,result=false,memory=0,repeat=null
 let scientific=false,history=false,expression=''
 const entries=[],pending=[]
 const priority={'+':1,'−':1,'×':2,'÷':2,'xʸ':3,'=':0}
 function number(n){
  value=Number.isFinite(n)?String(+n.toPrecision(12)):'Error'
  if(value==='Error'){op='';pending.length=0;repeat=null;expression=''}
 }
 function reset(){
  value='0';op=expression='';pending.length=0;repeat=null;waiting=result=false
 }
 function press(k){
  if(value==='Error')reset()
  if(k==='AC')return reset()
  if(k==='C'){value='0';result=waiting=false;repeat=null;if(!op)expression='';return}
  if(k==='⌫'){
   if(!waiting&&!result&&!value.includes('e'))value=value.slice(0,-1).replace(/^-?$/,'0')
   return
  }
  if(/^[0-9.]$/.test(k)){
   if(result)reset()
   if(waiting)value='0'
   waiting=false
   if(k==='.'&&value.includes('.')||value.replace(/\D/g,'').length>= (scientific?15:9)&&k!=='.')return
   value=(/^0$/.test(value)&&k!=='.'?'':value==='-0'&&k!=='.'?'-':value)+k
   return
  }
  let n=+value
  if(k==='mc'){memory=0;return}
  if(k==='m+'||k==='m−'){memory+=k==='m+'?n:-n;result=!op;return}
  if(k==='mr'||k==='±'||k==='%'||unary[k]){
   if(k==='±')value=waiting||value==='0'?'-0':value.startsWith('-')?value.slice(1):'-'+value
   else number(k==='mr'?memory:k==='%'?n*(op==='+'||op==='−'?pending.at(-1).left:1)/100:unary[k](n))
   waiting=false;repeat=null;result=k!=='±'&&!op
   if(!op)expression=''
   return
  }
  if(k==='='&&!op&&repeat){
   pending.push({left:n,operator:repeat.operator})
   n=repeat.right;op=repeat.operator;expression=format(value)+op
  }
  if(waiting&&k!=='='){
   expression=expression.slice(0,-op.length)+k
   pending.at(-1).operator=op=k
   return
  }
  expression=(op?expression:'')+format(String(n))
  // Defer addition and subtraction until higher priority operations finish.
  while(pending.length&&priority[pending.at(-1).operator]>=priority[k]){
   const {left,operator}=pending.pop()
   if(k==='=')repeat={operator,right:n}
   n=operators[operator](left,n)
   number(n)
   if(value==='Error')return
  }
  if(k==='='){
   if(op){entries.unshift([expression,value]);entries.length=Math.min(50,entries.length)}
   op='';waiting=false;result=true
  }else{
   pending.push({left:n,operator:k})
   expression+=k;op=k;waiting=true;result=false;repeat=null
  }
 }
 function key(e){
  if(e.metaKey||e.ctrlKey||e.altKey||history)return false
  const k=({'/':'÷','*':'×','-':'−',Enter:'=',Escape:'AC',Backspace:'⌫',c:'C',',':'.'})[e.key]||e.key
  if(!/^[0-9.+−×÷%=⌫C]$/.test(k)&&k!=='AC')return false
  press(k);return true
 }
 const top=classic?106:grid?H-430:H-(notch?407:386)
 let offset=0
 function draw(){
  box(0,20,320,H-20,classic?'#17171a':'black')
  if(history){
   txt('Done',35,49,16,'#ffa120');txt('History',160,49,18);txt('Clear',280,49,16,'#ffa120')
   target(0,20,75,50,()=>history=false);target(240,20,80,50,()=>{entries.length=offset=0})
   if(!entries.length)txt('No History',160,230,20,'#888')
   entries.slice(offset,offset+7).forEach(([s,v],i)=>{
    const y=80+i*68
    txt(s,300,y+13,16,'#aaa',400,'right',275);txt(format(v),300,y+40,25,'white',500,'right',275)
    box(18,y+65,302,1,'#333');target(0,y,320,66,()=>{reset();value=v;history=false})
   })
   return
  }
  if(classic){
   box(0,20,320,top-20,grad(20,86,'#757964','#e0e5cc','#f7f9ec'))
   box(0,top-5,320,5,'#0004')
   if(memory)txt('M',17,35,13,'#333')
  }
  if(modern){
   if(!waiting&&!result&&value!=='0'){
    txt('⌫',282,49,23)
    target(250,24,70,50,()=>press('⌫'))
   }
   box(12,30,37,37,'#29292c',19)
   line('M19 47A11 11 0 1 1 21 55M18 40V48H26M31 41V49L36 52','white',1.7)
   target(0,22,65,55,()=>{history=true;offset=0})
   txt(expression+(op&&!waiting?format(value):''),300,top-(notch?107:91),23,'#999',400,'right',283)
  }
  const label=format(value)
  txt(label,304,top-(classic?42:modern&&!notch?43:56),Math.min(classic?55:75,490/label.length),classic?'#111':'white',classic?400:200,'right',290)
  const clear=value==='0'||waiting||result||value==='Error'?'AC':'C'
  const rows=[...(classic||scientific?[['mc','m+','m−','mr']]:[]),
   [clear,'±','%','÷'],['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],[modern?'mode':'0',modern?'0':'','.','=']]
  const tall=classic&&!scientific
  if(tall)rows.splice(1,5,[clear,'±','÷','×'],['7','8','9','−'],['4','5','6','+'],['1','2','3','='],['0','','.',''])
  if(scientific)rows.unshift(['x²','xʸ','√x','1/x','π'],['sin','cos','tan','ln','log'])
  const step=(H-top-(grid?0:classic?4:17))/rows.length
  rows.forEach((row,i)=>row.forEach((k,j)=>{
   if(!k)return
   const margin=grid?0:5,cell=(320-2*margin)/row.length,x=margin+j*cell,y=top+i*step
   const w=cell*(k==='0'&&!modern?2:1),orange=!!operators[k]||k==='=',fn=i===rows.length-5&&!orange
   const height=tall&&k==='='?2*step:step
   const selected=waiting&&op===k||k==='mr'&&memory
   let ink='white'
   if(classic){
    const colors=orange&&(!tall||k==='=')?['#ffda7b','#ff970d','#da6500']:year===2007?['#fff','#c5c6c9','#8c8e93']:['#828388','#515255','#292a2c']
    box(x+3,y+4,w-6,height-6,'black',9)
    if(selected)box(x+1,y,w-2,height-3,'white',10)
    box(x+3,y+2,w-6,height-7,grad(y,height,...colors),8)
    box(x+5,y+4,w-10,step*.39,'#fff2',6)
    if(year===2007&&k!=='=')ink='#111'
   }else if(grid){
    box(x,y,w-.6,step-.6,orange?'#ff9500':fn?'#c6c7ca':'#dadbde')
    if(selected)box(x+2,y+2,w-5,step-5,'#cf6700')
    if(!orange)ink='black'
   }else{
    const d=Math.min(step-7,cell-8),r=d/2,bw=d+w-cell,bx=x+(w-bw)/2,by=y+(step-d)/2
    const fill=selected?'white':orange?'#ff9500':fn?modern?'#59595d':'#a5a5a5':'#333335'
    if(iosMajor>=26)box(bx-1,by-1,bw+2,d+2,grad(by,d,'#fff9','#fff1','#fff4'),r+1)
    box(bx,by,bw,d,fill,r)
    if(selected)ink='#ff9500'
    else if(fn&&!modern)ink='black'
   }
   const title=k==='mode'?(scientific?'123':'▦'):k
   txt(title,x+(k==='0'&&!modern&&!classic&&!grid?cell:w)/2,y+height/2,scientific?18:k.length>1?classic?20:24:classic?30:33,ink,classic?600:400)
   target(x,y,w,height,()=>{if(k==='mode')scientific=!scientific;else press(k)})
  }))
  if(!modern&&year>=2008)target(0,24,320,top-24,()=>scientific=!scientific)
 }
 function swipe(a,b,done){
  if(history&&done)offset=Math.max(0,Math.min(entries.length-7,offset+Math.sign(a.y-b.y)*5))
  else if(done&&a.y<top&&Math.abs(a.x-b.x)>28)press('⌫')
 }
 return {draw,key,swipe}
}

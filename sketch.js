import {liquid,glass} from './glass'
import {c,box,txt,dot,surface} from './display'
import {screenHeight as H} from './models'

const colors=['#191919','#007aff','#ff3b30','#ff9500','#ffcc00','#34b759','#af52de','#875438']
const tools=['Pen','Pencil','Marker','Eraser']
const widths=[2.5,1.5,12,19]
const gold='#ab7200',bottom=H-98,height=bottom-65

// Store compact vector strokes in screen coordinates. Composite on a separate
// transparent layer so erasing never clears the note or adjacent controls.
export function createSketch(strokes,save,refresh){
 const layer=surface(320,height,3)
 let tool=0,color=0,weight=1,current
 const redo=[]
 function paint({points:p,ink,width,alpha},ctx=layer){
  ctx.save()
  if(!ink)ctx.globalCompositeOperation='destination-out'
  ctx.globalAlpha=alpha
  ctx.strokeStyle=ctx.fillStyle=ink||'black'
  ctx.lineCap=ctx.lineJoin='round'
  ctx.lineWidth=width
  ctx.beginPath()
  if(p.length===2){
   ctx.arc(p[0],p[1],width/2,0,Math.PI*2);ctx.fill()
  }else{
   ctx.moveTo(p[0],p[1])
   for(let i=2;i<p.length-2;i+=2)
    ctx.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2)
   ctx.lineTo(p.at(-2),p.at(-1));ctx.stroke()
  }
  ctx.restore()
 }
 function rebuild(){
  layer.clearRect(0,0,320,height)
  strokes.forEach(stroke=>paint(stroke))
 }
 rebuild()
 function add({x,y}){
  if(!Number.isFinite(x)||!Number.isFinite(y))return
  const p=current.points
  x=Math.round(x);y=Math.max(0,Math.min(height,Math.round(y-65)))
  if(p.at(-2)===x&&p.at(-1)===y)return
  p.push(x,y);refresh()
 }
 function begin(p){
  if(p.y<65||p.y>=bottom)return false
  current={points:[],ink:tool===3?null:colors[color],width:widths[tool]*[.55,1,1.9][weight],alpha:[1,.58,.36,1][tool]}
  add(p)
  return true
 }
 function move(p,end){
  if(!current)return
  add(p)
  if(end){
   strokes.push(current);paint(current);current=null;redo.length=0
   save();refresh()
  }
 }
 function preview(y,h){
  const scale=Math.min(288/320,h/height),w=320*scale
  c.drawImage(layer.canvas,(320-w)/2,y,w,height*scale)
 }
 function draw(target,done){
  box(0,20,320,H-20,'#fff')
  for(const [x,title,from,to] of [[7,'Undo',strokes,redo],[70,'Redo',redo,strokes]]){
   txt(title,x+28,43,15,from.length?gold:'#bbb',500)
   if(from.length)target(x,20,58,45,()=>{to.push(from.pop());rebuild();save()})
  }
  if(liquid)glass(254,26,61,34,17,'#ffde6380')
  txt('Done',285,43,16,gold,600)
  target(250,20,70,45,done)
  box(0,64,320,1,'#ddd')
  c.drawImage(layer.canvas,0,65,320,height)
  if(current){
   c.save();c.beginPath();c.rect(0,65,320,height);c.clip();c.translate(0,65)
   // White ink previews erasure on the white paper before committing it.
   const temp={...current,ink:current.ink||'#fff'}
   paint(temp,c)
   c.restore()
  }
  if(liquid)glass(2,bottom,316,97,27,'#f9f9fbdd')
  else{box(0,bottom,320,98,'#f6f6f8');box(0,bottom,320,1,'#d5d5da')}
  tools.forEach((name,i)=>{
   const x=6+i*61
   if(tool===i)box(x,bottom+7,59,34,'#ffe7a1',10)
   txt(name,x+29,bottom+24,13,'#28282c',tool===i?600:400)
   target(x,bottom+2,61,43,()=>tool=i)
  })
  for(let i=0;i<3;i++){
   dot(260+i*21,bottom+24,2+i*1.6,i===weight?gold:'#bcbcc3')
   target(250+i*21,bottom+2,21,43,()=>weight=i)
  }
  colors.forEach((ink,i)=>{
   const x=27+i*38,y=bottom+68
   if(color===i&&tool!==3){dot(x,y,16,ink);dot(x,y,14,'white')}
   dot(x,y,11,ink)
   target(x-19,y-21,38,42,()=>{color=i;if(tool===3)tool=0})
  })
 }
 return {begin,move,draw,preview}
}

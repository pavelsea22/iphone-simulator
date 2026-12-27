import {box,dot,txt,grad} from './display'
import {screenHeight as H,model} from './models'

const palette=['#20253b','#fa4561','#ff943b','#ffdc41','#31ba80','#2885ee','#a05bea','#fff']
const artKey='pixelArt:'+model
const random=n=>Math.floor(Math.random()*n)
export function createStoreApps({bar,target,btn,tone,green,red}){
 const top=65+(H-480)/2
 let pixels=Array(100).fill(7),color=0,undo=[]
 try{const saved=JSON.parse(localStorage[artKey]);if(saved?.length===100)pixels=saved}catch{}
 function saveArt(){try{localStorage[artKey]=JSON.stringify(pixels)}catch{}}
 function remember(){
  undo.push(pixels.slice())
  if(undo.length>40)undo.shift()
 }
 function paint(x,y){
  const col=Math.floor((x-20)/28),row=Math.floor((y-top-9)/28)
  if(col>=0&&col<10&&row>=0&&row<10)pixels[row*10+col]=color
 }
 function stroke(start,end,done){
  if(start.y<top+9||start.y>=top+289||start.x<20||start.x>=300)return
  if(!start.lastPixel){remember();start.lastPixel={x:start.x,y:start.y}}
  const a=start.lastPixel
  const dx=(end.x??a.x)-a.x,dy=(end.y??a.y)-a.y,n=Math.ceil(Math.hypot(dx,dy)/9)||1
  for(let i=0;i<=n;i++)paint(a.x+dx*i/n,a.y+dy*i/n)
  start.lastPixel={x:a.x+dx,y:a.y+dy}
  if(done)saveArt()
 }
 function art(){
  bar('Pixel Art')
  box(0,65,320,H-65,'#e4e8ef')
  pixels.forEach((p,i)=>{
   const x=20+i%10*28,y=top+9+Math.floor(i/10)*28
   box(x,y,27,27,palette[p],2)
   target(x,y,28,28,()=>{remember();pixels[i]=color;saveArt()})
  })
  palette.forEach((p,i)=>{
   const x=37+35*i,y=top+318
   if(i===color)dot(x,y,17,'#11192f')
   dot(x,y,14,'white');dot(x,y,12,p)
   target(x-17,y-19,34,38,()=>color=i)
  })
  btn(20,top+352,132,43,'Undo',()=>{if(undo.length){pixels=undo.pop();saveArt()}})
  btn(168,top+352,132,43,'Clear',()=>{remember();pixels.fill(7);saveArt()},red)
 }
 let tiles,moves,solved
 function neighbors(i){
  return tiles.map((_,j)=>j).filter(j=>Math.abs(j%3-i%3)+Math.abs(Math.floor(j/3)-Math.floor(i/3))===1)
 }
 function swap(empty,i){tiles[empty]=tiles[i];tiles[i]=0}
 function ordered(){return tiles.every((v,i)=>v===(i+1)%9)}
 function shuffle(){
  tiles=[1,2,3,4,5,6,7,8,0];moves=0;solved=false
  let gap=8,last=-1
  for(let step=0;step<24;step++){
   const options=neighbors(gap).filter(i=>i!==last),next=options[random(options.length)]
   swap(gap,next);last=gap;gap=next
  }
  if(ordered())swap(8,7)
 }
 function puzzle(){
  if(!tiles)shuffle()
  bar('Slide Puzzle')
  box(0,65,320,H-65,grad(65,H-65,'#155972','#09263a'))
  txt(solved?'Solved in '+moves+' moves!':'Put the numbers in order, 1 to 8.',160,top+28,16)
  box(19,top+55,282,282,'#061f30',14)
  tiles.forEach((n,i)=>{
   if(!n)return
   const x=25+i%3*90,y=top+61+Math.floor(i/3)*90
   box(x,y,86,86,'#95511c',10)
   box(x,y,86,82,grad(y,82,'#ffdf82','#ef9527'),10)
   txt(n,x+43,y+42,39,'#64390f')
   target(x,y,88,88,()=>{
    const gap=tiles.indexOf(0)
    if(solved||!neighbors(gap).includes(i))return
    swap(gap,i);moves++;solved=ordered();tone(solved?880:310,.11)
   })
  })
  txt('Moves  '+moves,81,top+374,17)
  btn(163,top+352,137,43,'Shuffle',shuffle,green)
 }
 let question,round,score,guess
 function next(){
  const a=1+random(10),b=1+random(10),plus=random(2)
  const answer=plus?a+b:Math.abs(a-b),base=Math.max(0,answer-random(4))
  question={label:Math.max(a,b)+(plus?' + ':' − ')+Math.min(a,b),answer,base}
  guess=null
 }
 function restart(){round=1;score=0;next()}
 function quiz(){
  if(!question)restart()
  bar('Math Quiz')
  box(0,65,320,H-65,grad(65,H-65,'#20634f','#092c29'))
  txt('Question '+round+' of 10',25,top+31,15,'white',500,'left')
  txt('Score  '+score,295,top+31,15,'#ffde81',600,'right')
  txt(question.label+' = ?',160,top+105,41)
  for(let i=0;i<4;i++){
   const value=question.base+i,x=22+i%2*142,y=top+163+Math.floor(i/2)*85
   btn(x,y,134,76,String(value),()=>{
    if(guess!==null)return
    guess=value
    if(guess===question.answer){score++;tone(780,.15)}else tone(240,.12)
   },guess===null?undefined:value===question.answer?green:value===guess?red:undefined,28)
  }
  if(guess!==null){
   txt(guess===question.answer?'Correct!':'Answer: '+question.answer,80,top+366,17)
   btn(161,top+344,137,45,round===10?'Play Again':'Next',()=>{
    if(round===10)restart()
    else{round++;next()}
   },green)
  }
 }
 return {art,stroke,puzzle,quiz}
}

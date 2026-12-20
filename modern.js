import {surface} from './display'
import {duo,gen,pro,se,single,year,fullHeight} from './models'

// Draw once at Retina scale. Use the same composition on the lock and home screens.
export function deviceWallpaper(){
 const ctx=surface(320,fullHeight,3)
 ctx.scale(1,fullHeight/693)
 function gradient(x,y,u,v,...colors){
  const g=ctx.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
 }
 function orb(x,y,r,...colors){
  ctx.fillStyle=gradient(x-r*.35,y-r,x+r*.35,y+r,...colors)
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
 }
 function fill(...colors){
  ctx.fillStyle=gradient(0,0,100,693,...colors);ctx.fillRect(0,0,320,693)
 }
 if(gen>=17){
  const [base,tint,edge]=duo?['#0a1233','#4754c4','#9effff']:
   pro?gen===17?['#210f0c','#ce5223','#ffd597']:['#200821','#983753','#ffc0bc']:
   single?['#44133c','#ec83af','#ffe8ef']:['#071648','#4283da','#b5faff']
  fill(base,tint,base)
  ctx.translate(160,346);ctx.rotate(duo?.55:pro?-.35:.75)
  for(let i=-3;i<=3;i++){
   const x=i*106-62
   ctx.fillStyle=gradient(x,0,x+157,0,base,tint,edge,tint,base)
   ctx.beginPath();ctx.roundRect(x,-420+i*89,157,718,78);ctx.fill()
  }
 }else if(se||gen===13){
  const palette=se?(year===2020?['#120917','#fa1946','#ffac68']:['#11082d','#5752e6','#a3f5ff']):
   pro?['#010416','#1363cc','#adeeff']:['#03134e','#0382e7','#99ffe4']
  fill(...palette)
  ctx.translate(160,347);ctx.rotate(pro?-.74:.6)
  for(let i=-3;i<=3;i++){
   const x=i*119
   ctx.fillStyle=gradient(x,0,x+119,0,palette[0],palette[1],palette[2],palette[0])
   ctx.beginPath();ctx.roundRect(x,-490+i*87,119,940,59);ctx.fill()
  }
 }else if(gen===12){
  fill('#022c6b','#027cab','#000e36')
  for(const y of [108,400,630])for(let j=0;j<(pro?3:1);j++)
   orb(y===400?100:190,y,218-j*44,pro?'#002657':'#05aaff','#00123ad9',pro?'#6efcff':'#f5af87')
 }else if(gen===14){
  fill('#160930','#020111','#000825')
  const tint=pro?'#883fd5':'#035dee',edge=pro?'#f0b3ff':'#5af4ff'
  orb(160,46,300,'#030218',tint,edge,'#05010d')
  orb(160,650,304,'#000009',tint,'#131236','#040015')
 }else if(gen===16&&pro){
  fill('#160f0f','#000000','#251715')
  ctx.translate(160,347);ctx.rotate(.38)
  for(let i=-1;i<=1;i++){
   const x=i*238-115
   ctx.fillStyle=gradient(x,0,x+230,0,'#ffdbbd','#87594c','#180f12','#050304','#080709','#b77c65')
   ctx.beginPath();ctx.roundRect(x,-440+i*170,230,880,115);ctx.fill()
  }
 }else{
  const [dark,mid,bright]=single?['#060609','#454650','#ebecff']:gen===11?['#030c10','#23554b','#a5ffe4']:
   pro?['#100f0f','#716453','#f4e4ce']:gen===15?['#163657','#5997b5','#dbffff']:['#030946','#3343e5','#9bf7ff']
  fill(mid,dark)
  for(const [x,y,r] of [[10,60,246],[300,232,191],[0,477,219],[320,687,250]])
   orb(x,y,r,bright,mid,dark,mid,bright)
 }
 return ctx.canvas
}

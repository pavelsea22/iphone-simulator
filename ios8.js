// The simulator uses 320-wide input coordinates. Render at the native
// 750 × 1334 resolution and keep the same hit coordinates as older apps.
import {c,box,grad,txt,dot,line,path,surface} from './display'
import {cellular,iosMajor,widgets,utilities,recent,seven,eleven} from './models'

const white='#fff',black='#111',blue='#007aff'
const green=['#76fa72','#0bce34'],sky=['#19cafa','#126ef5']
const backgrounds=[
 green,white,white,['#eceef1','#93969b'],white,black,'#eee',sky,black,'#333',white,'#bbbcc1',
 green,['#1466f5','#55d6ff'],white,['#ff5b3e','#ff255d'],'#d1d1ce',['#ee54ef','#9833ef'],sky,black,white,'#ffffff55',
 '#ffc200','#ff4141','#1cc8c0','#343442',white,white,['#35d5ee','#0094da'],white,black,
 ['#ffbb28','#ff7800'],white,green,['#ffdc42','#ffb216'],['#e55cf9','#8a2acb']
]
if(recent){
 backgrounds[15]=widgets?['#fc6071','#f52241']:white
 backgrounds[29]=white
 backgrounds[30]='#26272a'
 backgrounds[16]='#cdcfd3'
 if(!seven)backgrounds[28]='#161719'
 backgrounds.push(white,white,eleven?'#d6e8f2':white,'#ff9500','#17163a')
}
const glassIcons=iosMajor>=26
if(glassIcons){
 backgrounds[0]=backgrounds[12]=backgrounds[33]=['#57f35a','#00c42c']
 backgrounds[3]=['#929398','#e1e1e2','#85858a']
 backgrounds[8]=white
 backgrounds[13]=['#04a9ff','#1357f9']
 backgrounds[18]=['#00caff','#0062ff']
}
function ring(x,y,r,color,width=1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function ticks(n,r,len,width,col){
 c.save();c.translate(28.5,28.5)
 for(let j=0;j<n;j++){box(-width/2,-r,width,typeof len==='function'?len(j):len,col);c.rotate(2*Math.PI/n)}
 c.restore()
}
function note(ink=white){
 path('M23 41V16Q23 14 25 14L42 10Q44 10 44 12V36H41V20L26 23V41Z',ink)
 for(let [x,y] of [[19,42],[37,37]]){c.beginPath();c.ellipse(x,y,7,5,-.32,0,7);c.fill()}
}
function clock(date){
 dot(28.5,28.5,25,white)
 for(let n=1;n<=12;n++)txt(n,28.5+19*Math.sin(n*Math.PI/6),29-19*Math.cos(n*Math.PI/6),6.8,black,500)
 if(glassIcons)ticks(60,26,j=>j%5?1.4:3,1,black)
 const minutes=date.getMinutes()+date.getSeconds()/60
 for(const [angle,length,w,color] of [[(date.getHours()+minutes/60)/12,12,2,black],[minutes/60,21,1.4,black],[date.getSeconds()/60,23,.8,'#ff7a00']]){
  c.save();c.translate(28.5,28.5);c.rotate(angle*2*Math.PI);box(-w/2,-length,w,length+2,color,1);c.restore()
 }
 dot(28.5,28.5,1.5,'#ff7a00')
}
export function flatIcon(id,x,y,date){
 c.save();c.translate(x,y)
 const bg=backgrounds[id]
 box(0,0,57,57,Array.isArray(bg)?grad(0,57,...bg):bg,13);c.clip()
 if(glassIcons&&[0,12,13,15,18,33].includes(id)){
  c.shadowColor='#04144e50';c.shadowBlur=4;c.shadowOffsetY=2
 }
 switch(id){
 case 0:
  path('M6 26C6 2 51 2 51 26C51 38 38 46 24 44Q19 48 12 48Q17 45 17 42Q6 37 6 26',white);break
 case 1:
  if(glassIcons){
   txt(date.toLocaleDateString('en-US',{weekday:'short'}),28.5,11,11,'#fa2f25',600)
   txt(date.getDate(),28.5,35,34,black,400);break
  }
  txt(date.toLocaleDateString('en-US',{weekday:'long'}),28.5,11,9,'#ff3030',400,'center',51)
  txt(date.getDate(),28.5,35,37,black,200);break
 case 2:
  c.translate(28.5,28.5)
  for(const color of ['#ff9200','#ffd600','#95d820','#00b9b2','#367bea','#985ac7','#ff367a','#ff4a32']){
   box(-7.5,-25,15,23,color+'c9',8);c.rotate(Math.PI/4)
  }break
 case 3:
  if(glassIcons){
   for(const [r,a,b] of [[24,'#303035','#0c0b10'],[21,'#050509','#595764'],[18,'#25242b','#020107'],[14,'#020313','#353867'],[10,'#182144','#090818']])
    dot(28.5,28.5,r,grad(28-r,2*r,a,b))
   dot(23,22,5,'#9bbcff88');dot(23,22,3,'#edfaff')
   dot(35,33,2.8,'#bbbaff');dot(30,17,1.2,'#fff')
   ring(28.5,28.5,24,'#ffffff66',.8);break
  }
  box(6,17,45,30,'#25252a',4);box(17,12,23,9,'#25252a',3)
  dot(28,31,11,'#ccc');dot(28,31,9,'#25252a');dot(45,22,2,'#ffd12c');break
 case 5:
  for(let j=1;j<6;j++)box(j*10,0,.5,57,'#888')
  line('M-2 40L5 33L10 36L17 25L22 27L30 14L35 20L41 16L48 26L59 12',white,1.4)
  box(30,0,.8,57,'#49baff');dot(30,14,2.5,'#49baff');break
 case 6:
  path('M0 0H57V18H0','#f6cd67');path('M0 0H18V57H0','#8ed56c')
  line('M0 50L57 16M0 28H57M18 0V57',white,5)
  line('M35 58V20L52 1',white,11);line('M35 58V20L52 1','#378dfa',6)
  box(4,8,21,15,'#1672be',5);box(4,7,21,4,'#f33');txt('280',14,16,8)
  dot(35,37,13,white);path('M27 45L35 25L43 45L35 41Z',blue);break
 case 7:
  dot(19,22,12,'#ffdc16');dot(31,29,12,'#fff');dot(19,35,7,white);dot(43,34,8,white);box(19,32,24,10,white);break
 case 8:clock(date);break
 case 9:
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)dot(13+k*15,10+j*12,5,k===2?'#ffa100':j?'#999':'#ddd');break
 case 10:
  box(0,0,57,15,glassIcons?grad(0,15,'#ffe655','#ffbe02'):'#ffd632');for(let y=19;y<57;y+=10)box(0,y,57,.6,'#bbb');break
 case 11:
  dot(28.5,28.5,26,'#e7e7ec');ticks(44,25,4,1.8,'#55565c');ring(28.5,28.5,21,'#55565c',1.4)
  ticks(24,19,5,2,'#48484d');ring(28.5,28.5,13,'#48484d',2);ticks(12,12,6,2,'#48484d')
  ring(28.5,28.5,5,'#48484d',2);break
 case 12:
  path('M9 13Q15 5 19 10L24 19Q25 22 20 25Q24 33 32 37Q35 32 38 33L47 38Q52 42 44 48C34 53 4 23 9 13',white);break
 case 13:
  if(glassIcons){
   box(6,14,45,30,grad(14,30,'#fff','#83c4ff'),5)
   path('M7 42L24 26H33L50 42Q49 44 46 44H11Q8 44 7 42',grad(26,18,'#9ac9ff','#f0faff'))
   path('M7 16Q8 14 11 14H46Q49 14 50 16L31 32Q28 34 26 32Z',grad(14,19,'#fff','#deefff'));break
  }
  box(7,14,43,30,white,3);line('M6 44L23 28M34 28L51 44M6 15L28 32L51 15','#3faafa',1.4);break
 case 14:
 case 19:
  dot(28.5,28.5,25,id===14?grad(4,49,'#04d9ff','#095fff'):black)
  ticks(64,24,j=>j%2?2:4,.65,white)
  path('M44 12L25 25L32 32Z','#ff382b');path('M13 45L25 25L32 32Z',white);break
 case 15:note(recent&&!widgets?grad(10,35,'#fa3352','#a256db','#4389f9'):white);break
 case 16:
  dot(27,23,10,'#888');box(10,34,34,15,'#888',8)
  ;['#ff4841','#ffba24','#38d479',blue].forEach((v,j)=>box(50,j*14,7,14,v));break
 case 17:
  path('M28 4L35 20L54 22L40 34L44 52L28 42L12 52L16 34L2 22L21 20Z','#ffffff80');note();break
 case 18:
  if(recent&&!seven){
   c.lineCap='round'
   line('M10 35H35M16 44L34 12M24 12L42 44M41 35H48',white,5)
   break
  }
  ring(28.5,28.5,23,white,2)
  line('M10 33H47M15 43L30 14M29 19L42 42',white,4)
  path('M12 48L13 41L17 44ZM40 40Q48 41 46 47L41 45Z',white);break
 case 20:
  for(let j=0;j<25;j++){let h=3+18*Math.sin(j*23)**4;box(4+j*2,28-h,1,2*h,j===12?'red':black)}break
 case 21:
  utilities.forEach((v,j)=>{c.save();c.translate(5+j%3*16,5+Math.floor(j/3)*16);c.scale(.25,.25);flatIcon(v,0,0,date);c.restore()});break
 case 22:box(22,12,13,35,white,4);box(18,10,21,9,white,2);break
 case 23:for(let [a,b] of [[14,14],[43,14],[28,28],[14,43],[43,43]])dot(a,b,5,white);break
 case 24:txt('°C',28,28,29);break
 case 25:for(let j=0;j<5;j++)box(3+11*j,9,8,39,white);for(let j of [0,1,3])box(9+11*j,9,6,22,black);break
 case 26:
  ;['#0af','#ff9a00','#e350bd','#58cc29'].forEach((f,j)=>{
   const y=10+j*12;ring(10,y,4,f);dot(10,y,2.5,f);box(18,y+4,39,.6,'#bbb')
  });break
 case 27:
  for(let [a,b,r,f] of [[20,20,17,'#177aff'],[40,32,15,'#ed3898'],[20,41,12,'#56d742'],[40,10,7,'#ffb300']])dot(a,b,r,grad(b-r,r*2,f+'dd',f+'77'))
  break
 case 28:
  if(recent&&!seven){
   path('M17 22C9 17 3 27 10 37Q13 42 17 39Q22 42 25 35Q18 31 25 24Q22 20 17 22M17 20Q17 15 23 14Q22 20 17 20',white)
   txt('tv',38,30,25,white,600);break
  }
  box(0,0,57,19,black);for(let j=-10;j<60;j+=15)path('M'+j+' 0h8l7 9h-8zM'+(j+7)+' 10h8l-7 9h-8z',white);break
 case 29:
  if(recent){
   path('M10 12H21L47 38V46H37L10 20ZM10 24L21 35V46H10ZM36 12H47V33L36 22Z','#ff3455')
   break
  }
  ;['#ddd','#56a3da','#ff6044','#fed32c'].forEach((f,j)=>{box(0,5+j*13,57,15,f);txt(['News','Art','Travel','SPORT'][j],28,12+j*13,10,j?white:black)});break
 case 30:
  if(recent){
   ;['#55bfd9','#ffb643','#ff514d','#69d292'].forEach((col,i)=>box(6,8+i*6,45,21,col,3))
   path('M0 32H20Q28 42 37 32H57V57H0','#353637');break
  }
  ;['#ff9a14','#189bd6','#57bd40','#ef4640'].forEach((f,j)=>{box(1,1+j*14,55,17,f,3);txt(['✈','▣','●','★'][j],28,9+j*14,11)});break
 case 31:path('M8 15Q19 12 27 18V45Q17 39 8 42ZM30 18Q38 12 49 15V42Q40 39 30 45Z',white);break
 case 32:path('M38 30C34 26 21 18 27 11Q33 5 38 12Q44 5 49 11C55 18 42 26 38 30',grad(8,22,'#ff2255','#ff4d3e'));break
 case 33:box(6,15,31,27,white,5);path('M39 22L51 15V42L39 35Z',white);break
 case 34:dot(28,23,14,white);box(22,30,12,12,white,2);box(23,44,10,3,white);break
 case 36:
  for(let j=0;j<4;j++){
   c.save();c.translate(28,29);c.scale(1-j*.2,1-j*.2)
   path('M-24 -4L0 -24L24 -4H20V19H-20V-4Z',['#ff931b','#ffbe10','#ffe477','#fff'][j]);c.restore()
  }break
 case 37:
  box(6,11,19,14,'#319dff',3);box(6,15,45,30,'#168afb',4);box(6,19,45,26,grad(19,26,'#65d3ff','#1987fa'),4);break
 case 38:
  dot(28,28,25,'#53c65d');dot(28,28,21,'#a2e57c')
  path('M28 28L10 17Q16 5 28 5Z',white);dot(28,28,9,white);dot(28,28,6,blue);break
 case 39:
  for(const x of [18,39]){dot(x,17,7,white);box(x-9,26,18,19,white,6)}break
 case 40:
  for(const [y,col] of [[35,'#46d7fb'],[23,'#ff466f']]){
   c.save();c.translate(28,y);c.scale(1,.64);c.rotate(.785);box(-16,-16,32,32,col,6);c.restore()
  }break
 case 35:
  for(const r of [12,19])ring(28,25,r,white,2)
  dot(28,25,5,white);box(23,32,10,19,white,5);break
 }
 c.restore()
}

let skyCanvas
// Cache a star field, diffuse Milky Way and mountain ridges for both screens.
export function wallpaper(){
 if(!skyCanvas){
  const s=surface(320,568,2)
  const g=s.createLinearGradient(0,0,0,568)
  ;['#041326','#072b53','#175985','#6275a5','#9b89ac','#ffb69c','#36273e'].forEach((v,j)=>g.addColorStop(j/6,v))
  s.fillStyle=g;s.fillRect(0,0,320,568)
  let seed=1428
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let j=0;j<25000;j++){
   const y=rand()*460,x=j<7000?rand()*320:255-y*.35+(rand()+rand()+rand()-1.5)*91
   const r=rand()**9
   s.fillStyle=j<7000?'#ffffffaa':'#ffe8fc46'
   s.fillRect(x,y,.2+r*.8,.2+r*.8)
   if(j>7000&&j%7===0){s.fillStyle='#f0dbff05';s.beginPath();s.arc(x,y,rand()*13,0,7);s.fill()}
  }
  for(let j=0;j<3;j++){
   let drift=0
   for(let x=0;x<320;x++){
    drift=drift*.94+rand()*4-2
    const y=450+j*32+drift-45*Math.abs(Math.cos(x*.014-j*2))+10*Math.sin(x*.05+j)
    s.fillStyle=['#857a99','#4e506e','#222d46'][j];s.fillRect(x,y,1,568-y)
    s.fillStyle='#ffe2ef52';s.fillRect(x,y,1,rand()*Math.max(1,15+drift))
   }
  }
  skyCanvas=s.canvas
 }
 c.drawImage(skyCanvas,0,0,320,568)
}
export function status8(time,light,wifi,quiet,playing,airplane,mobileData){
 const ink=light?white:black
 if(!light)box(0,0,320,20,'#f8f8f8')
 if(airplane)txt('✈',13,10,14,ink)
 else{
 if(recent&&!seven){for(let j=0;j<4;j++)box(5+j*4,12-j*2,3,3+j*2,ink,1)}
 else for(let j=0;j<5;j++)dot(5+j*5,9,2,ink)
 txt('AT&T',44,10,10,ink,400)
 }
 if(wifi){
  for(let r of [2,4,6]){c.strokeStyle=ink;c.lineWidth=1.4;c.beginPath();c.arc(67,13,r,3.94,5.49);c.stroke()}
 }else if(!airplane&&mobileData)txt(cellular,70,10,10,ink,500)
 txt(time,160,10,10.6,ink,500)
 if(playing)txt('▶',259,10,9,ink)
 if(quiet)path('M281 4A6 6 0 1 0 286 13A7 7 0 0 1 281 4',ink)
 c.strokeStyle=ink;c.lineWidth=.7;c.beginPath();c.roundRect(291,5,22,9,2);c.stroke()
 box(292.5,6.5,19,6,ink,1);box(314,8,1.5,3,ink)
}

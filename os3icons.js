// iPhone OS 3 SpringBoard artwork at the original 57-point size.
import {c,box,grad,txt,dot,line,path} from './display'
const white='#fff',steel=['#fcfcff','#a9aab4','#48494e']
function rays(count,r,length,width,color){
 c.save();c.translate(28.5,28.5)
 for(let i=0;i<count;i++){box(-width/2,-r,width,length,color);c.rotate(2*Math.PI/count)}
 c.restore()
}
function gear(x,y,r){
 c.save();c.translate(x,y)
 for(let j=0;j<32;j++){c.rotate(Math.PI/16);box(-1.2,-r-2,2.4,5,'#eeeeef')}
 dot(0,0,r,grad(-r,2*r,...steel));dot(0,0,r-3,'#242426')
 for(let j=0;j<9;j++){c.rotate(Math.PI*2/9);box(-1.6,-r+2,3.2,r-2,'#939498')}
 dot(0,0,7,'#39393e');dot(0,0,4,'#aaa');dot(0,0,2,'#555')
 c.restore()
}
export function classic(i){
 const fill=(...stops)=>box(0,0,57,57,grad(0,57,...stops))
 const blue=['#2341a4','#0871ed','#7adfff']
 const green=['#95ef78','#009000','#24ed32']
 switch(i){
 case 0:
  fill(...green)
  c.shadowColor='#000b';c.shadowBlur=3;c.shadowOffsetY=2
  path('M10 27C10 6 47 6 47 27Q47 43 26 42Q20 46 13 45Q18 43 18 39Q10 35 10 27',grad(12,34,'#fff','#bbd4f5','#fff'))
  c.shadowBlur=c.shadowOffsetY=0;break
 case 3:
  fill(...steel)
  for(const [r,color] of [[19,'#eee'],[18,'#161719'],[16,'#373940'],[13,'#07090c'],[10,grad(18,20,'#6a94b3','#041123','#5598c8')],[6,'#08182a']])dot(28,28,r,color)
  dot(25,25,3,'#bdecffbb');dot(32,31,1.6,'#fff9');break
 case 4:
  fill('#a57441','#e2bc88','#996737')
  for(let j=0;j<57;j+=2)box(0,j,57,.6,'#66330050')
  box(3,4,51,42,'#f2e0bf',12);box(4,5,49,40,grad(5,40,'#acb89a','#46553b','#879779'),12)
  for(const x of [9,48]){dot(x,50,4,'#bc9c73');dot(x,50,3,'#312617');line('M'+(x-2)+' 51l4 -3','#91877d')}
  for(let x=19;x<=38;x+=3)box(x,48,1,5,'#4f341e')
  break
 case 5:
  fill('#4979ef','#2044a8','#45c1fa')
  for(let j=1;j<7;j++){box(j*8,0,.6,57,'#fff7');box(0,j*8,57,.6,'#fff7')}
  line('M0 35L6 36L10 30L14 35L20 23L25 36L31 34L39 15L44 31L48 24L52 33L57 26',white,1.8);break
 case 6:
  fill('#e5dfc9','#c3baa4')
  for(let j=-12;j<70;j+=7)line('M0 '+j+'l57 8M'+j+' 0l-5 57','#fff',1)
  line('M16 0V57M0 17L57 9',white,10);line('M16 0V57M0 17L57 9','#ffb600',7)
  box(25,7,25,19,'#fff',8);box(26,8,23,17,'#1552a4',7);box(26,8,23,5,'#c10a12',2);txt('280',37,19,10)
  line('M14 33V49','#333',1.5);dot(14,33,5,'#b00');dot(12.5,31,2,'#ff9e80');break
 case 7:
  fill('#4685fd','#0055cf','#39c8ff')
  c.save();c.translate(0,-5);rays(48,22,10,.8,'#ffb32477');c.restore()
  dot(28,23,15,'#ed8131');dot(28,23,13.5,grad(10,26,'#ff7900','#fff530','#ffa720'));txt('73°',30,48,13);break
 case 8:
  fill('#222','#000');dot(28,29,24,'white')
  for(let j=1;j<=12;j++)txt(j,28+19*Math.sin(j*Math.PI/6),29-19*Math.cos(j*Math.PI/6),7,'#222')
  line('M18 19L28 29H45','#111',2);line('M28 34V8','#db1515');dot(28,29,2,'#c00');break
 case 9:
  fill(...steel);box(2,2,53,53,'#151515',9)
  ;['+','−','×','='].forEach((sign,k)=>{
   const x=6+k%2*24,y=6+Math.floor(k/2)*24
   box(x,y,21,21,k===3?grad(y,21,'#ffb132','#f56800'):grad(y,21,'#957b6b','#493931','#887366'),5)
   txt(sign,x+10.5,y+11,16)
  });break
 case 11:
  fill(...steel);box(2,2,53,53,'#505054',9);box(4,4,49,49,grad(4,49,...steel),8)
  gear(29,37,22);gear(10,53,13);gear(48,53,13);break
 case 12:
  fill(...green);c.shadowColor='#000a';c.shadowBlur=2;c.shadowOffsetY=2
  path('M12 17Q14 10 21 13L24 21Q25 24 20 25Q24 34 32 36Q34 31 37 33L45 37Q45 44 39 44Q21 42 12 17',grad(12,32,'#fff','#bed4ef','#fff'))
  c.shadowBlur=c.shadowOffsetY=0;break
 case 13:
  fill(...blue)
  for(let j=0;j<17;j++)dot(j*4,50+4*Math.sin(j),5+j%5,'#ffffff44')
  box(11,17,35,23,white,1);line('M11 40L28 25L46 40M11 17L28 32L46 17','#344972',1.2)
  path('M11 17L28 31L46 17',white);break
 case 14:
  fill(...blue);rays(32,26,4,1,'#fffc');rays(8,26,15,2,white)
  path('M7 49L25 24L32 31Z',white);path('M50 7L25 24L32 31Z','#f32')
  dot(28,28,2,'#444');break
 case 15:
  fill('#ff863e','#ff7a00','#ffdb00')
  box(17,8,23,41,white,3);box(20,11,17,14,grad(11,14,'#ffb352','#fd7200'))
  dot(28.5,37,8,'#ff9300');dot(28.5,37,3,white);break
 case 19:
  fill('#422511','#947151','#321907')
  dot(28,28,26,'#947253');dot(28,28,24,'#f4ecd9');rays(48,23,2,.7,'#725038')
  c.save();c.translate(28,28)
  for(let j=0;j<8;j++){path('M0 -16L4 0H-4Z',j===0?'#bf1920':'#715743');path('M0 -16V0H-4Z','#c7a886');c.rotate(Math.PI/4)}
  c.restore();txt('N',28,10,7,'#b00');txt('S',28,47,7,'#653f29');dot(28,28,2,'#29160e');break
 case 20:{
  const red=c.createLinearGradient(0,0,57,0)
  ;['#240407','#a00000','#190000','#b40000','#230307'].forEach((color,j)=>red.addColorStop(j/4,color))
  box(0,0,57,57,red);box(27,42,3,15,'#aaa')
  line('M15 25V33A13 13 0 0 0 41 33V25','#b7b7b7',2)
  box(18,4,21,38,grad(4,38,...steel),10)
  for(let y=9;y<39;y+=3)box(20,y,17,2,'#17181a',1)
  box(27,5,3,36,'#999');box(18,23,21,4,'white');break
 }
 default:return false
 }
 return true
}

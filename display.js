import {classic} from './os3icons'
import {flatIcon} from './ios8'
import artwork from './icons.json'
import {iosMajor,duo,widgets,panel,year,recent,seven,notch,eleven,topInset,fullHeight,flat as hardwareFlat,fiveC,five,screenHeight,four,ios5,modern,utilities} from './models'
export function surface(w,h,s=1){
 const a=document.createElement('canvas');a.width=w*s;a.height=h*s
 const c=a.getContext('2d');c.scale(s,s);c.textBaseline='middle'
 return c
}
const flat=hardwareFlat||fiveC
export const c=panel?surface(...panel):notch?(eleven?surface(828,1792):surface(1125,2436)):fiveC?surface(640,1136):flat?surface(750,1334):surface(320,screenHeight,four?2:1)
if(flat){c.scale(c.canvas.width/320,c.canvas.height/fullHeight);c.translate(0,topInset)}
// The layout uses 320 logical units across. Duo's cover and each inner
// pane are wider, so keep anchors in layout units but draw artwork 1:1.
export let pixelScale=1
export function setPaneSize(width,height){
 pixelScale=320*height/(fullHeight*width)
}
if(duo)setPaneSize(...panel)
export function proportional(anchor,paint){
 if(pixelScale===1)return paint()
 const scale=pixelScale
 c.save();c.translate(anchor,0);c.scale(scale,1);c.translate(-anchor,0)
 pixelScale=1 // Child glyphs inherit the corrected coordinate system.
 try{return paint()}finally{pixelScale=scale;c.restore()}
}
export function radius(r){return pixelScale===1?r:{x:r*pixelScale,y:r}}
export function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
export function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,radius(r));c.fill()}
export const fontFamily=recent?'px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif':four?'px "Helvetica Neue",Helvetica,Arial,sans-serif':'px Helvetica,Arial,sans-serif'
export function txt(t,x,y,size=16,f='white',weight=600,align='center',max=315){
 c.fillStyle=f;c.textAlign=align;c.font=weight+' '+size+fontFamily;if(pixelScale===1)c.fillText(t,x,y,max)
 else{
  c.save();c.scale(pixelScale,1)
  c.fillText(t,x/pixelScale,y,max/pixelScale);c.restore()
 }
}
export function dot(x,y,r,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r*pixelScale,r,0,0,Math.PI*2);c.fill()}
export function line(p,f,w=1){c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(p))}
export function path(p,f){c.fillStyle=f;c.fill(new Path2D(p))}
export const apps=['Text','Calendar','Photos','Camera','YouTube','Stocks','Maps','Weather','Clock','Calculator','Notes','Settings','Phone','Mail','Safari','iPod','Contacts','iTunes','App Store','Compass','Voice Memos','Utilities','Torch','Dice','Convert','Piano','Reminders','Game Center','Videos','Newsstand','Passbook']
if(flat){
 apps.push('iBooks','Health','FaceTime','Tips','Podcasts')
 apps[17]='iTunes Store';apps[21]='Extras'
}
if(recent){
 apps.push('Home','Files',eleven?'Find My':'Find iPhone','Friends','Shortcuts')
 apps[29]='News';apps[30]='Wallet'
 if(!seven)apps[28]='TV'
 if(eleven){apps[31]='Books';apps[21]='Utilities'}
}
if(ios5)apps[15]='Music'
if(modern)apps[0]='Messages'
Object.assign(apps,{43:'Tic-Tac-Toe',44:'Pixel Art',45:'Slide Puzzle',46:'Math Quiz'})
const colors=['25b300 b3ff2a','f00 fff','50b9ff fff','aaa 333','c89661 754426','05245a 1e70bf','b2e98f fff','064dac 4bcaff','171719 000','49494b 111','ffffda ffe134','ddd 666','20a600 b5ff36','006bf9 71e1ff','0868ad 51c8ff','ff7700 ffd233','fff0bd c48953','f866f4 681cb3','58dfff 0046c2','383838 060606','516176 11151f','888 333','fbcb41 d17a04','fc4739 95050a','42cab0 006067','555 111','63544c 211916','e3b959 74400c','50c3eb 0066b4','d7a06a 703811','282828 000000']
// Matching classic artwork from https://github.com/zagnut531/iOS-6-Icons
// Use the canvas variants below for designs that changed between releases.
const tiles=[]
const early=year<=2009
export const iconsReady=Promise.all(apps.map((name,id)=>{
 if(typeof Image==='undefined')return
 let key=name
 if(year===2007){
  // The preliminary guide predates YouTube. Its TV icon shipped in June.
  key=(id===4?'early/':'os1/')+name
 }else if(early){
  // The chart and handset changed in OS 3. Calendar always renders today's date.
  key=id===7?'os1/Weather':(id===5||id===12?'os'+(year-2006)+'/':'early/')+name
 }else if(flat){
  // Keep the circled tools on iOS 8/10, and the later News mark on iOS 13.
  if(!recent&&id!==11||seven&&id===18)return
  if(widgets&&id===15)return
  if(iosMajor>=26&&[0,1,2,3,8,10,12,13,14,18,33].includes(id))return
  if(eleven&&[5,26].includes(id))return
  key='flat/'+(eleven&&id===29?'News13':name)
 }else if(iosMajor===4||iosMajor===5){
  // Retain the 114px assets for designs unchanged in iOS 6.
  if(artwork['ios4/'+name])key='ios4/'+name
 }
 if(!artwork[key])return
 return new Promise(resolve=>{
  const img=new Image()
  img.onload=()=>{tiles[id]=img;resolve()}
  img.onerror=()=>resolve()
  img.src='data:image/'+(early?'png':flat?'webp':'jpeg')+';base64,'+artwork[key]
 })
}))
function storeIcon(i,x,y){
 c.save();c.translate(x,y)
 const pair=[['#337dc2','#163156'],['#f77aa9','#6538bc'],['#ffc561','#d8620a'],['#56b989','#125546']][i-43]
 box(0,0,57,57,grad(0,57,...pair),flat?13:10);c.clip()
 if(i===43){
  line('M20 5V52M37 5V52M5 20H52M5 37H52','#ffffff99',1.6)
  line('M8 8l9 9M17 8l-9 9M24 24l9 9M33 24l-9 9M40 40l9 9M49 40l-9 9','white',3)
  for(const [a,b] of [[45,12],[12,45]]){dot(a,b,6,'#ffbd36');dot(a,b,3,'#244f81')}
 }else if(i===44){
  ;['0110110','1111111','1111111','0111110','0011100','0001000'].forEach((row,j)=>{
   for(let k=0;k<7;k++)if(row[k]==='1')box(8+k*6,12+j*6,6,6,j<2?'#fff':'#ffe67c')
  })
 }else if(i===45){
  for(let j=0;j<4;j++){
   const a=7+j%2*22,b=7+Math.floor(j/2)*22
   box(a,b,20,20,j===2?'#a54b17':'#ffefca',4)
   if(j!==2)txt([1,2,0,3][j],a+10,b+10,16,'#86410c')
  }
 }else{
  line('M28 6V51M6 28H51','#ffffff55',1)
  ;['+','−','×','÷'].forEach((mark,j)=>txt(mark,16+j%2*25,16+Math.floor(j/2)*25,21,j===3?'#ffdf68':'white'))
 }
 if(!flat)path('M0 0H57V24Q28 34 0 24Z',grad(0,32,'#ffffff99','#ffffff21'))
 c.restore()
}
export function icon(i,x,y,d){
 if(pixelScale!==1)return proportional(x+28.5,()=>icon(i,x,y,d))
 if(i>=43&&i<=46)return storeIcon(i,x,y)
 if(flat){
  if(!tiles[i])return flatIcon(i,x,y,d)
  c.save();c.beginPath();c.roundRect(x,y,57,57,13);c.clip()
  c.drawImage(tiles[i],x,y,57,57);c.restore();return
 }
 c.save();c.translate(x,y)
 if(tiles[i]){
  c.beginPath();c.roundRect(0,0,57,57,early?10:11);c.clip()
  c.drawImage(tiles[i],0,0,57,57);c.restore();return
 }
 box(0,0,57,57,grad(0,57,...colors[i].split(' ').map(v=>'#'+v)),10);c.clip()
 if(year<=2011&&i===1){
  box(0,0,57,57,'white')
  box(0,0,57,17,grad(0,17,'#ffb5ac','#ef7370','#c70000'))
  box(0,17,57,5,grad(17,5,'#0004','#0000'))
  txt(d.toLocaleDateString('en-US',{weekday:'long'}),28.5,9,10,'white',700,'center',54)
  txt(d.getDate(),28.5,39,39,'#262626',700)
  c.restore();return
 }
 if(year!==2009||!classic(i))switch(i){
 case 0:c.shadowBlur=4;c.shadowColor='#4549';box(5,9,47,34,'white',17);path('M18 39Q18 46 11 49Q22 49 28 41','white');c.shadowBlur=0;if(!modern)txt('SMS',28.5,27,16,'#5acc09',700);break
 case 1:box(0,0,57,57,'#fff');box(0,0,57,16,grad(0,16,'#fa745f','#be0000'));txt(d.toLocaleDateString('en-US',{weekday:'long'}),28.5,9,10,'white',700,'center',54);txt(d.getDate(),28.5,38,39,'#111',400);break
 case 2:c.save();if(year===2009){path('M31 57Q39 45 56 39Q49 57 31 57','#49712a');c.translate(3,4);c.scale(.82,.82)}c.translate(28,29);line('M0 0L6 40','#568122',6)
 for(let j=0;j<33;j++){c.rotate(2.4);c.fillStyle=grad(-29,20,'#fff785',j%2?'#ffbd00':'#ffdb03','#a84900');c.beginPath();c.ellipse(0,-17,3.7,10+j%3,0,0,7);c.fill()}
 dot(0,0,12,'#6e390b');dot(0,0,9,'#311b12');for(let k=0;k<155;k++)dot(Math.cos(k*2.4)*Math.sqrt(k),Math.sin(k*2.4)*Math.sqrt(k),.55,k%3?'#af641a':'#ffed72');c.restore();break
 case 3:for(let [r,f] of [[27,'#222'],[25,'#bbb'],[23,'#333'],[21,'#111'],[18,'#444'],[16,'#080915'],[12,grad(15,26,'#114474','#020212','#3b4089')],[7,'#030519']])dot(28,28,r,f);dot(22,21,4,'#85bffd88');dot(33,33,2,'#cecaff');break
 case 4:
 for(let j=0;j<57;j+=2)box(0,j,57,.6,'#55250044')
 if(!modern){
  box(4,4,49,39,'#38261d',6);box(6,6,45,35,grad(6,35,'#869787','#eaf3d9','#899c8a'),8)
  for(let x of [10,20]){dot(x,49,4,'#bbb');dot(x,49,3,'#29231e');line('M'+(x-2)+' 51l4 -4','#888')}
  for(let x=28;x<50;x+=3)box(x,46,1,6,'#41291a')
  break
 }
 box(3,7,51,44,'#322622',6);box(6,10,37,38,grad(10,38,'#aaa','#fff','#999'),9);for(let y of [15,25]){dot(48,y,4,'#aaa');dot(48,y,3,'#333')}for(let y=32;y<46;y+=3)box(45,y,6,1,'#999');break
 case 5:for(let j=1;j<6;j++){box(10*j,0,.6,57,'#fff6');box(0,10*j,57,.6,'#fff6')}path('M0 45L8 36L14 38L22 21L28 31L35 28L43 33L57 12V57H0','#69adff88');line('M0 45L8 36L14 38L22 21L28 31L35 28L43 33L57 12','white',2);break
 case 6:box(27,0,32,57,'#dfd8c5');for(let j=-50;j<70;j+=11)line('M0 '+j+'l60 38M'+j+' 0l-38 60','white',2);line('M-5 48L62 15','#ffb000',6);line('M17 0V57','#fff',10);line('M17 0V57','#ffc934',6);box(6,12,22,19,'#1860b6',7);box(6,12,22,5,'#ea2518');txt('280',17,24,10);if(five){line('M38 59V19L47 10','#fff',9);line('M38 59V19L47 10','#3777ec',6);path('M29 42L38 21L47 42L38 38Z','#fff');break}
 line('M36 44l8 -25','#444',2);dot(44,19,7,'#af0000');dot(42,17,2,'#fff8');break
 case 7:for(let j=0;j<30;j++){c.translate(28,21);c.rotate(Math.PI/15);path('M-2 -9L0 -22L2 -9','#fff8');c.translate(-28,-21)}dot(28,21,15,'#ffab00');dot(28,21,13,grad(8,26,'#fffec7','#ffcb00'));txt('73°',30,46,21);break
 case 8:dot(28,28,25,'white');for(let j=1;j<=12;j++)txt(j,28+19*Math.sin(j*Math.PI/6),28-19*Math.cos(j*Math.PI/6),8,'black');line(four?'M16 20L28 28L40 16':'M16 18L28 28H48','black',2);line(four?'M28 23V49':'M28 33V5','red');dot(28,28,2,'red');break
 case 9:
 box(0,0,57,57,'#221b17')
 ;['+','−','×','='].forEach((a,k)=>{
  let x=k%2*28,y=k>1?28:0
  box(x+1,y+1,27,27,k===3?grad(y,28,'#ffb62a','#dc5600'):grad(y,28,'#8a7361','#362923'),year===2007?14:3)
  txt(a,x+14,y+15,22)
 });break
 case 10:for(let y=15;y<58;y+=8)box(0,y,57,.7,'#8498ba');box(11,0,.6,57,'#ff8170');box(0,0,57,11,grad(0,11,'#9d5e39','#402819'));line('M0 9H57','#e8c08d');break
 case 11:for(let [x,y,r] of [[42,12,12],[14,45,14],[32,30,19]]){c.save();c.translate(x,y);for(let j=0;j<20;j++){c.rotate(Math.PI/10);box(-2,-r-3,4,7,'#383838')}dot(0,0,r,'#222');dot(0,0,r-2,'#888');dot(0,0,r-5,'#333');for(let j=0;j<6;j++){c.rotate(Math.PI/3);box(-1.5,0,3,r-2,'#aaa')}dot(0,0,5,'#444');dot(0,0,3,'#ccc');c.restore()}break
 case 12:path('M8 14Q8 10 17 7Q20 6 21 10L25 18Q26 21 21 24Q24 32 33 36Q36 30 40 32L49 37Q52 39 46 47Q42 53 27 44Q10 33 8 14','white');break
 case 13:box(5,13,47,32,'white',2);line('M5 45L27 26L52 45M5 14L28 34L52 14','#587293',1.5);path('M5 13L28 32L52 13','#fff');break
 case 14:dot(28,29,27,'#eee');dot(28,29,25,grad(5,48,'#00669d','#00bfff'));for(let j=0;j<60;j++){c.translate(28,29);c.rotate(Math.PI/30);box(0,-24,1,j%5?2:5,'white');c.translate(-28,-29)}txt('N',28,14,9);txt('S',28,44,9);path('M11 47L24 25L32 33','white');path('M45 10L24 25L32 33','#ed1f22');dot(28,29,2,'#333');break
 case 15:
 box(0,0,57,57,grad(0,57,'#ffb642','#ff7800','#ffc700'))
 if(ios5){
  path('M24 42V16L41 10V37H39V21L26 26V42','#541708')
  for(let [x,y] of [[20,44],[35,39]]){c.beginPath();c.ellipse(x,y,6,4,-.4,0,7);c.fill()}
  break
 }
 box(14,4,29,49,'white',3);box(17,7,23,17,grad(7,17,'#ffbd42','#f58100'))
 dot(28.5,38,10,'#ffa300');dot(28.5,38,4,'white');break
 case 16:
 box(5,0,3,57,'#93613d');for(let j=0;j<4;j++)box(48,3+j*13,10,12,['#ef5944','#f1ad26','#62ad50','#367cce'][j],2)
 dot(28,20,10,'#795335');box(13,32,30,16,'#795335',8);break
 case 17:case 18:
 c.save();c.translate(28.5,28.5)
 for(let j=0;j<72;j++){c.rotate(Math.PI/36);path('M0 0L-1 41L1 41Z','#ffffff13')}
 c.restore()
 dot(28,28,23,'white');dot(28,28,21,i===17?grad(7,42,'#8c0aab','#e657ed'):grad(7,42,'#0057cc','#36c9ff'))
 if(i===17&&!modern){path('M23 13H33V29H41L28 43L15 29H23Z','white');break}
 if(i===17){line('M23 38V20L38 16V34M23 24L38 20','white',3);dot(19,38,5,'white');dot(34,34,5,'white')}
 else{
 // Pencil, brush and ruler
 box(10,30,37,5,'white',1)
 for(let x=13;x<46;x+=3)box(x,30,1,2,'#3885cb')
 path('M12 44L14 36L27 12L32 15L18 39Z','white')
 line('M15 35L19 37M25 15L30 18','#1378da',1)
 path('M28 19L31 16L43 36L38 39ZM39 40L44 37Q48 39 46 45Q40 45 39 40','white')
 }
 break
 case 19:
 dot(28,28,26,'#ad8f61');dot(28,28,24,'#191921')
 for(let j=0;j<4;j++)txt('NESW'[j],28+18*Math.sin(j*Math.PI/2),28-18*Math.cos(j*Math.PI/2),9)
 path('M38 10L23 26L33 31','#f32');path('M18 47L23 26L33 31','#fff');dot(28,28,3,'#cba673');break
 case 20:
 box(0,0,57,57,grad(0,57,'#242839','#68718a','#1b1a22'))
 box(19,5,19,30,grad(5,30,'#fff','#999','#eee'),9)
 for(let y=10;y<31;y+=3)box(21,y,15,1.7,'#333')
 box(27,6,3,27,'#ccc')
 line('M15 22V26A13 13 0 0 0 41 26V22M28 39V49M17 49H39','#eee',3);break
 case 21:
 box(1,1,55,55,'#aaa',9);box(3,3,51,51,'#202226',7)
 for(let y=5;y<53;y+=3)box(5,y,47,1,'#ffffff15')
 utilities.forEach((id,j)=>{c.save();c.translate(5+j%3*16,5+Math.floor(j/3)*16);c.scale(.25,.25);icon(id,0,0,d);c.restore()});break
 case 22:dot(28,28,20,'#1d262e');dot(28,28,16,'#fff');dot(28,28,12,'#fffbb5');break
 case 23:for(let [x,y] of [[14,14],[42,14],[28,28],[14,42],[42,42]])dot(x,y,5,'white');break
 case 24:txt('°C',28,19,22);txt('°F',28,41,22);break
 case 26:
 box(4,4,49,49,'#faf9f0',4)
 for(let y of [10,23,36]){
 box(8,y,10,10,'#999',2);box(9,y+1,8,8,'white',1)
 box(22,y+4,26,2,'#a7a69f');box(5,y+12,47,1,'#d4d4ce')
 }
 line('M8 13L13 18L21 7','#333',2.6);break
 case 27:
 ;['#ce2937','#368050','#1472c7','#e7a017'].forEach((color,j)=>{
 const x=3+j%2*26,y=3+Math.floor(j/2)*26
 box(x,y,25,25,color,4);txt(['♞','♣','★','♟'][j],x+12,y+13,20)
 });break
 case 28:
 box(0,0,57,20,'#171719')
 for(let j=-10;j<60;j+=15)path('M'+j+' 0h8l7 9h-8zM'+(j+7)+' 11h8l-7 9h-8z','#fff')
 for(let y=24;y<57;y+=4)box(0,y,57,1,'#ffffff22');break
 case 29:
 box(3,3,51,51,grad(3,51,'#59321a','#d49858','#57311c','#d49d63'),2)
 for(let y of [7,31]){
 for(let j=0;j<3;j++){
 let x=6+15*j;box(x,y,13,18,['#fff','#ac3035','#355e87'][j]);txt(['News','Art','TIME'][j],x+6.5,y+3,4,j?'white':'black',700,'center',12)
 box(x+2,y+6,9,7,['#969f99','#dfb47d','#93b9ce'][j])
 for(let k=14;k<18;k+=2)box(x+1,y+k,11,.6,j?'#fff':'#333')
 }
 box(1,y+18,55,4,grad(y+18,4,'#ffdc99','#854925'))
 }break
 case 30:
 ;['#df8425','#3ba2d2','#76b73c','#d2443a'].forEach((color,j)=>{
  const y=2+j*13
  box(2,y,53,16,color,3);box(4,y+1,49,1,'#ffffff68')
  txt(['✈','▣','☕','★'][j],28,y+8,12)
 })
 break
 case 25:for(let j=0;j<5;j++)box(3+j*11,9,8,39,'white',2);for(let j of [0,1,3])box(9+j*11,9,6,22,'black');break

 }
 if(i!==1)path('M0 0H57V24Q28 34 0 24Z',grad(0,32,'#ffffff99','#ffffff21'))
 c.restore()
}

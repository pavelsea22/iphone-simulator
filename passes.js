import {box,grad,txt,dot,line,c,proportional} from './display'
import {iosMajor as ios,screenHeight as H,notch} from './models'
import {liquid,glass} from './glass'

const legacy=ios===6,pay=ios>=8,large=ios>=11
const bg=liquid?'#f2f2f7':ios>=13?'#000':'#222327',ink=liquid?'#111':'white'
const cards=[
 ['Pacific Air','✈','FLIGHT','PA 204','#148fc7','#004c91'],
 ['Market Coffee','☕︎','BALANCE','$12.50','#218565','#004737'],
 ['Grand Cinema','★','SHOWTIME','7:30 PM','#cf443c','#871423'],
 ['Harbor Bank','','','DEBIT','#135ba1','#101d4f'],
 ['Sound Transit','➜','BALANCE','$8.75','#944cc4','#54208f']
]
// Version 1 QR rows for fictional ticket IDs, generated offline.
const codes=[
 [2083455,1069889,1525597,1527133,1531229,1067329,2086271,2816,1394194,1577065,1107222,1482863,607579,7842,2081526,1065866,1530571,1525858,1528073,1066051,2085205],
 [2082687,1068865,1528669,1531229,1529693,1071425,2086271,6912,1557884,242060,484910,1607711,162320,8189,2083173,1071074,1531186,1531188,1529532,1068037,2085560],
 [2086015,1065025,1527133,1530973,1528157,1070657,2086271,6912,1145593,1939202,195190,1839355,780740,7616,2085277,1067836,1530433,1525535,1524340,1066197,2087407],
 null,
 [2088319,1067073,1527133,1530205,1528157,1071681,2086271,7936,1146617,203671,609846,274495,715227,4549,2087222,1067833,1531593,1526571,1525364,1066221,2086355],
]
function ticket(id,y,expanded){
 const [name,mark,label,value,a,b]=cards[id],h=id===3?185:expanded?391:185
 c.save();c.shadowBlur=12;c.shadowOffsetY=-2;c.shadowColor='#0007'
 box(10,y,300,h,grad(y,h,a,b),12);c.restore()
 c.save();c.beginPath();c.roundRect(10,y,300,h,12);c.clip()
 if(legacy){
  box(10,y,300,24,grad(y,24,'#ffffff44','#ffffff08'))
  box(10,y,300,1,'#fff9')
 }
 if(id===3){
  for(let i=0;i<26;i++){
   c.beginPath();c.arc(305,220+y,140+i*3,0,Math.PI*2);c.strokeStyle='#79d7ff40';c.lineWidth=1;c.stroke()
  }
  txt(name,26,y+25,19,'white',700,'left')
  txt('DEBIT',294,y+25,11,'white',500,'right')
  txt('••••  4208',26,y+158,14,'white',500,'left')
  dot(260,y+153,17,'#eb001b');dot(281,y+153,17,'#ffae00cf')
 }else{
  dot(37,y+26,16,'#ffffff25');txt(mark,37,y+26,21)
  txt(name,60,y+27,17,'white',600,'left',146)
  txt(label,295,y+15,9,'#ffffffce',600,'right')
  txt(value,295,y+32,16,'white',500,'right')
  if(id===0){
   txt('SEATTLE',26,y+74,11,'white',600,'left')
   txt('SAN FRANCISCO',294,y+74,11,'white',600,'right')
   txt('SEA',26,y+106,42,'white',400,'left')
   txt('✈',160,y+105,31,'#ffffffb0')
   txt('SFO',294,y+106,42,'white',400,'right')
  }else{
   box(10,y+56,300,78,'#0002')
   for(let x=14;x<310;x+=16){
    if(id===2){box(x,y+60,9,6,'#fff9',1);box(x,y+124,9,6,'#fff9',1)}
    else line('M'+x+' '+(y+134)+'l48 -78','#ffffff10',7)
   }
   txt(id===2?'Evening Show':id===1?'Coffee Card':'Day Pass',160,y+95,26)
  }
  const fields=id===0?[['BOARDING','9:05 AM'],['GATE','C12'],['ZONE','3'],['SEAT','14A']]:
   id===2?[['SCREEN','2'],['ROW','F'],['SEAT','12']]:id===1?[['MEMBER','Misha'],['REWARDS','8 stars']]:[['REGION','Seattle'],['FARE','Youth']]
  fields.forEach(([k,v],j)=>{
   const x=26+j*(id===0?69:270/fields.length)+(id===0&&j?17:0)
   txt(k,x,y+152,10,'#ffffffcc',600,'left');txt(v,x,y+174,18,'white',500,'left')
  })
  if(expanded){
   for(let x=18;x<302;x+=8)box(x,y+202,5,1,'#fff8')
   for(const x of [10,310])dot(x,y+202,8,bg)
   proportional(160,()=>{
    box(87.5,y+218,145,145,'white',6)
    codes[id].forEach((bits,r)=>{
     for(let j=0;j<21;j++)if(bits&(1<<(20-j)))box(107.5+j*5,y+238+r*5,5,5,'black')
    })
   })
   txt('Sample pass',160,y+377,11,'white',400)
  }
 }
 c.restore()
}
export function createPasses({target,save,stored}){
 let selected=null,details=false,picker=false
 const ids=Array.isArray(stored)?stored.filter(id=>cards[id]):pay?[3,0,1,2]:[0,1,2]
 function reset(){selected=null;details=picker=false}
 function draw(){
  box(0,-40,320,H+40,bg)
  if(legacy)for(let i=0;i<H;i+=3){box(0,i,320,1,'#fff1');if(i<320)box(i,0,1,H,'#fff1')}
  const top=large?89:pay?59:35
  if(selected===null&&!picker){
   if(large)txt('Wallet',14,56,29,ink,700,'left')
   if(pay){
    if(liquid)glass(272,38,32,32,16,'#ffffffdd')
    else dot(286,large?55:39,11,'white')
    txt('+',liquid?288:286,large?55:39,21,'#111',500)
    target(262,21,58,large?55:38,()=>picker=true)
   }
   let y=top
   const bank=ids.includes(3)?Math.min(199,H-top-196-(ids.length-2)*51):0
   const gap=Math.min(62,(H-top-196-(notch?24:0)-bank)/Math.max(1,ids.length-(bank?2:1)))
   ids.forEach((id,i)=>{
    ticket(id,y,false)
    target(10,y,300,185,()=>selected=id)
    y+=id===3?bank:gap
   })
   if(!pay||!ids.length){
    txt(pay?'Add Card':legacy?'Add Passes':'Add Pass',160,H-43,16,ink,500)
    target(0,H-74,320,60,()=>picker=true)
   }
   return
  }
  if(liquid)glass(12,26,66,34,17,'#fffe')
  else if(legacy)box(8,26,58,30,grad(26,30,'#777','#222'),7)
  txt(picker?'Cancel':'Done',liquid?45:38,42,15,ink)
  target(0,20,84,45,()=>details?details=false:reset())
  if(picker){
   txt(pay?'Add to Wallet':'Add Pass',160,95,24,ink)
   txt('Choose a sample card',160,126,14,ink,400)
   cards.forEach(([name,,,,a],id)=>{
    if(id===3&&!pay)return
    const y=156+(id===4&&!pay?3:id)*59
    box(12,y,296,52,liquid?'white':'#ffffff18',10);box(24,y+13,41,26,a,4)
    txt(name,77,y+26,16,ink,500,'left')
    txt(ids.includes(id)?'✓':'+',280,y+26,20,ink)
    target(12,y,296,52,()=>{
     if(!ids.includes(id)){if(id===3)ids.unshift(id);else ids.push(id);save()}
     picker=false;selected=id
    })
   })
   return
  }
  if(details){
   txt('Card Details',160,42,16,ink)
   box(12,82,296,186,'white',13)
   txt(cards[selected][0],160,118,22,'#111')
   txt(selected===3?'Sample card •••• 4208':'Sample pass',160,154,16,'#555',400)
   txt('For simulator use only',160,181,13,'#777',400)
   box(12,210,296,1,'#ddd')
   txt(selected===3?'Remove Card':'Remove Pass',160,238,16,'#ed3232',400)
   target(12,210,296,58,()=>{ids.splice(ids.indexOf(selected),1);save();reset()})
   return
  }
  ticket(selected,72,true)
  const x=286,y=legacy?441:42
  dot(x,y,12,legacy?'#fff6':liquid?'white':'#ffffff33')
  txt(ios>=13?'•••':'i',x,y,ios>=13?11:16,ink)
  target(x-21,y-21,42,42,()=>details=true)
  if(selected===3){
   dot(160,320,26,'#ffffff33')
   txt(notch?'Face ID':'Touch ID',160,320,12,ink)
   txt('Simulated Apple Pay',160,369,16,ink,400)
  }
 }
 return {draw,ids,reset}
}

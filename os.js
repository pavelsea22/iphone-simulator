import {model,version,capacity,serial,year,layout,utilities,four} from './models'
import {c,box,txt,line,path,dot,grad,icon,apps,surface} from './display'
import {reply,names} from './replies'
const entry=document.getElementById('entry')
const storageKey='iphone'+String(year).slice(-2)
const catalog=[22,23,24,25]
let data={}
try{data=JSON.parse(localStorage[storageKey]||'{}')}catch{}
let installed=year===2007?[]:(data.installed||[]).filter(id=>catalog.includes(id))
let threads=data.threads||names.map((n,i)=>[{body:['Hey! How’s the new iPhone?','Want to take photos this weekend?','Pizza tonight?'][i]}]),unread=data.unread||[0,0,0],notes=data.notes||[],pending=data.pending||[]
function save(){try{localStorage[storageKey]=JSON.stringify({threads,unread,notes,pending,installed})}catch{}}
let app=-1,page=0,chat=-1,locked=false,sleep=false,shutdown=false,powerOff=false,silent=false,vol=10,muted=false,ac,refresh=true,targets=[],input='',focus=false,offset=0,limit=0,slider=0,banner='',expiry=0,alert=-1,animation=0,origin=[0,0],now=new Date(),last=0
let month=new Date(),selected=month.getDate(),photo=-1,photos=[0,1,2,3,4,5],playing=false,track=0,beat=0,stopwatch=0,started=0,call=0,brightness=1,wifi=true,city=0,stock=0,calc='0',operand=0,op='',replace=false
export function unlockAudio(){try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}
export function toggleAudio(){muted=!muted;unlockAudio();tone(750);return muted}
function tone(f,len=.07,delay=0,type='sine',media=false){
 if(!ac||muted||(!media&&silent)||!vol)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.013*vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)
}
let volumeUntil=0
function notify(s,i=-1){volumeUntil=0;banner=s;alert=i;expiry=Date.now()+(i<0?1200:3800);refresh=true}
function receive(p){
 let i=p.i,t=threads[i],body=reply(i,p.body,t)
 t.push({body});pending=pending.filter(q=>q!==p)
 if(app!==0||chat!==i||sleep||locked){unread[i]++;if(!powerOff)notify(names[i]+': '+body,i)}
 else offset=0
 if(!powerOff)[659,880,1109].forEach((n,k)=>tone(n,.42,k*.115))
 refresh=true;save()
}
function send(){
 let body=input.trim()
 if(!body)return
 caps=true;numeric=false
 threads[chat].push({mine:true,body});input='';entry.value='';offset=0
 tone(550);tone(950,.14,.05)
 let prior=pending.find(p=>p.i===chat)
 if(prior){body=prior.body+' '+body;pending=pending.filter(q=>q!==prior)}
 let p={i:chat,body,due:Date.now()+900+Math.min(body.length*22,1300)+Math.random()*1200}
 pending.push(p);save()
}
function blur(){entry.blur();focus=false}
function edit(v=''){entry.inputMode=app===0?'none':'text';input=v;entry.value=v;entry.focus({preventScroll:true});focus=true;refresh=true}
entry.oninput=()=>{input=entry.value;if(input.length>500){input=input.slice(0,500);entry.value=input}if(app===10){notes[page-1]=input;save()}tone(1000,.023);refresh=true}
entry.onblur=()=>{focus=false;refresh=true}
export function typing(e){
 if(!focus)return false
 if(e.key==='Escape'){blur();return true}
 if(e.key==='Enter'){e.preventDefault();if(app===0)send();else if(app===14){page=1;blur()}else if(app===10){entry.value+=' ';entry.oninput()}refresh=true}
 return true
}
function open(i,p=0){
 stopEditing()
 if(app===20){memoStart=playStart=0}
 blur();app=i;page=p;chat=-1;photo=-1;input='';offset=0;call=0;animation=performance.now();refresh=true
}
export function hardware(id,long=false){
 refresh=true
 if(powerOff){if(id==='power'){powerOff=sleep=false;locked=true;tone(600)}return}
 if(id==='home'&&editing){stopEditing();return}
 if(id==='power')stopEditing()
 if(id==='power'&&long){shutdown=true;sleep=false;slider=0;return}
 if(id==='power'||id==='home'){
 blur();banner='';slider=0
 if(shutdown){shutdown=false;return}
 if(sleep){sleep=false;return}
 if(id==='home'){if(!locked){if(app<0)springPage=0;open(-1)};return}
 sleep=locked=true;tone(210,.12,0,'triangle');return
 }
 if(id==='mute'){silent=!silent;volumeUntil=Date.now()+1250}
 else {vol=Math.max(0,Math.min(16,vol+(id==='up'?1:-1)));volumeUntil=Date.now()+1250}
 tone(750)
}
function target(x,y,w,h,fn,tileId){targets.push({x,y,w,h,fn,tileId})}
function at(x,y){return targets.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
export function hold(x,y){
 if(app>=0||locked||shutdown||sleep||editing||!installed.length||at(x,y)?.tileId===undefined)return false
 editing=refresh=true
 return true
}
export function action(x,y){
 if(sleep)return
 const b=at(x,y)
 if(b){b.fn();refresh=true;return}
 if(focus)blur()
}
export function swipe(start,end,done){
 if(sleep||deleting!==null)return
 if((locked||shutdown)&&start.y>(shutdown?10:386)&&start.x<95){
 slider=Math.max(0,Math.min(212,(end.x??start.prevX??start.x)-start.x));if(end.x)start.prevX=end.x
 if(done){if(slider>165){if(shutdown){powerOff=sleep=true;shutdown=playing=false}else{locked=false;tone(820,.12)}}slider=0}
 }else if(!locked&&!shutdown){
 if(end.y!==undefined){offset=Math.max(0,Math.min(limit,offset+end.y-(start.oy??start.y)));start.oy=end.y}
 if(done&&Math.abs(end.x-start.x)>45){let k=end.x<start.x?1:-1;if(app<0)springPage=Math.max(0,Math.min(pageCount()-1,springPage+k));if(app===2&&photo>=0)photo=(photo+k+photos.length)%photos.length;if(app===7)city=(city+k+3)%3}
 }
 refresh=true
}
function volumeHUD(){
 const off=!vol||(silent&&!playing)
 box(82,160,156,156,'#101115cf',17)
 txt(playing?'Volume':silent?'Silent':'Ringer',160,185,17)
 path('M126 230H139L156 215V265L139 250H126Z','white')
 if(off)line('M169 228L192 251M169 251L192 228','white',4)
 else for(let r of [13,23,33]){
  c.beginPath();c.arc(161,240,r,-.84,.84);c.strokeStyle='white';c.lineWidth=4;c.stroke()
 }
 for(let j=0;j<16;j++)box(97+j*8,289,6,8,!off&&j<vol?'white':'#57585a',1)
}
function time(d=now){return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
function status(){
 box(0,0,320,20,app<0||locked?'#000':grad(0,20,'#333','#000'))
 for(let j=0;j<5;j++)box(4+j*3.6,15-j*2.5,2.6,2+j*2.5,'white')
 txt('AT&T',42,11,12)
 if(wifi){for(let i of [4,7,10]){c.strokeStyle='white';c.lineWidth=2;c.beginPath();c.arc(72,16,i,3.94,5.49);c.stroke()}}else txt(year===2007?'E':'3G',72,11,12)
 txt(locked?'🔒':time(),160,11,13);if(playing)txt('▶',261,10,10)
 box(291,5,24,11,'white',2);box(315,8,2,5,'white');box(292,6,22,9,'#111',1);box(293,7,20,7,grad(7,7,'#e5ffd0','#56ce30','#9be85f'))
}
let springPage=0,editing=false,deleting=null
function stopEditing(){editing=false;deleting=null}
function deleteDialog(){
 const id=deleting
 // Only the dialog buttons may receive taps while confirming.
 targets=[]
 box(0,20,320,460,'#0007')
 box(17,163,286,154,'#ffffffaa',14)
 box(19,165,282,150,grad(165,150,'#455c80','#10254a'),12)
 txt('Delete “'+apps[id]+'”?',160,193,20)
 txt('You can reinstall it from the App Store.',160,229,14,'white',400,'center',264)
 btn(28,258,128,46,'Cancel',()=>deleting=null)
 btn(164,258,128,46,'Delete',()=>{
  installed=installed.filter(item=>item!==id)
  if(id===23)roll=5
  if(id===24)degrees=20
  springPage=Math.min(springPage,pageCount()-1)
  deleting=null
  if(!installed.length)stopEditing()
  save()
 },red)
}
function pageCount(){return Math.ceil((layout.length+installed.length)/16)}
function tile(i,x,y){
 if(editing){
  c.save();c.translate(x+28,y+28)
  c.rotate(.045*Math.sin(Date.now()/65+i*2));c.translate(-x-28,-y-28)
 }
 icon(i,x,y,now)
 c.shadowColor='#000';c.shadowBlur=3;c.shadowOffsetY=2
 txt(apps[i],x+28.5,y+68,13,'white',600,'center',78);c.shadowBlur=c.shadowOffsetY=0
 if(!i&&unread.some(Boolean)){dot(x+54,y+4,12,'white');dot(x+54,y+4,10,'red');txt(unread.reduce((a,b)=>a+b),x+54,y+5,13)}
 if(editing){
  c.restore()
  if(installed.includes(i)){
   dot(x+3,y+3,13,'white');dot(x+3,y+3,11,'#16171b')
   txt('×',x+3,y+3,20)
   target(x-11,y-10,35,35,()=>deleting=i)
  }
 }else target(x-9,y-6,76,81,()=>{origin=[x+28,y+28];open(i)},i)
}
function home(){
 if(four){
 box(0,0,320,480,grad(0,480,'#293848','#93afbe','#415667'))
 for(let j=1;j<95;j++){
 let x=160+159*Math.sin(123*j),y=240+239*Math.sin(547*j),r=2+j%8
 dot(x,y,r,'#14202b66');dot(x,y-1,r-1,grad(y-r,r*2,'#28374988','#ffffff99'));dot(x-r*.37,y-r*.5,r*.18,'white')
 }
 }
 if(four){
  box(0,422,320,58,grad(422,58,'#ffffffb0','#9ea7adaa','#383c43ee'))
  box(0,422,320,1,'#fff9')
  c.save();c.globalAlpha=.29;c.translate(0,455);c.scale(1,-.65)
  for(let j=0;j<4;j++)icon(12+j,11+j*80,-57,now)
  c.restore()
  box(0,455,320,25,grad(455,25,'#30374200','#303742eb'))
 }else{
  box(0,389,320,91,grad(389,91,'#888','#444','#171717','#666'))
  for(let j=0;j<320;j+=3)box(j,390,1,90,'#fff2')
 }
 ;[...layout,...installed].slice(springPage*16,springPage*16+16).forEach((id,j)=>tile(id,11+j%4*80,30+Math.floor(j/4)*84))
 for(let j=0;j<4;j++)tile(12+j,11+j*80,397)
 if(pageCount()>1)for(let j=0;j<pageCount();j++){
 let x=160+(j-(pageCount()-1)/2)*28
 dot(x,372,4,j===springPage?'white':'#ffffff69');target(x-14,354,28,34,()=>springPage=j)
 }
}
const blue=['#92abca','#56769e','#48678f'],green=['#96ed82','#3caf31','#268421'],red=['#ff9696','#df2828','#aa0303']
function btn(x,y,w,h,label,fn,colors=blue,size=15){
 box(x,y,w,h,'#0007',7);box(x+1,y+1,w-2,h-2,grad(y,h,...colors),6);box(x+2,y+2,w-4,h*.44,'#ffffff29',5)
 txt(label,x+w/2,y+h/2+1,size,'white',600,'center',w-5);target(x,y,w,h,fn)
}
function bar(title,left,fn,right,rf){
 box(0,20,320,45,grad(20,45,'#becde0','#8299b9','#607da6'));txt(title,160,44,20,'#395374',700,'center',158);txt(title,160,43,20,'white',700,'center',158)
 if(left)btn(5,27,72,31,left,fn,blue,13)
 if(right)btn(243,27,72,31,right,rf,blue,13)
}
function row(y,title,sub,fn,h=59){
 box(0,y,320,h-1,'white');txt(title,15,y+(sub?h*.33:h*.5),18,'#151515',600,'left',260)
 if(sub)txt(sub,15,y+h*.72,14,'#67717f',400,'left',276)
 txt('›',300,y+h/2,27,'#929aa6');target(0,y,320,h,fn)
}
function wrap(s,max,size=16){
 c.font=size+'px Helvetica,Arial,sans-serif';let lines=['']
 for(let word of s.split(' ')){
 if(c.measureText(lines.at(-1)+' '+word).width>max&&lines.at(-1))lines.push('')
 for(let ch of (lines.at(-1)?' ':'')+word){if(c.measureText(lines.at(-1)+ch).width>max)lines.push('');lines[lines.length-1]+=ch}
 }
 return lines
}
let caps=true,numeric=false
function keyboard(){
 box(0,264,320,216,grad(264,216,'#a8b1be','#677689'))
 function key(x,y,w,label,fn,light=true){
 box(x,y+2,w,42,'#3b4452',5)
 box(x,y,w,42,grad(y,42,...(light?['#fff','#dfe4eb']:['#97a4b7','#5c6c83'])),5)
 txt(label,x+w/2,y+22,label.length>1?15:23,light?'#111':'white',label.length>1?600:400)
 target(x-2,y-3,w+4,49,()=>{fn();entry.focus({preventScroll:true});focus=true})
 }
 function append(ch){entry.value=input+ch;entry.oninput();caps=false}
 const rows=numeric?['1234567890','-/:;()$&@','.,?!#%+']:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM']
 rows.forEach((row,j)=>[...row].forEach((ch,k)=>key(162-row.length*16+k*32,272+j*53,28,ch,()=>append(caps?ch:ch.toLowerCase()))))
 key(3,378,39,'⇧',()=>caps=!caps,caps)
 key(278,378,39,'⌫',()=>{entry.value=input.slice(0,-1);entry.oninput();caps=!input},false)
 key(3,431,72,numeric?'ABC':'123',()=>numeric=!numeric,false)
 key(81,431,155,'space',()=>append(' '))
 key(242,431,75,'Send',send,false)
}
function conversation(i){caps=true;numeric=false;chat=i;unread[i]=0;save();offset=0;edit()}
function messages(){
 if(chat<0){
 bar(page?'New Message':'Messages',page?'Cancel':null,()=>page=0,page?null:'Compose',()=>page=1)
 names.forEach((n,i)=>row(65+i*68,(unread[i]?'🔵 ':'')+n,page?'Tap to send a text':threads[i].at(-1).body,()=>conversation(i),68));return
 }
 box(0,65,320,373,'#dce5ee')
 let bottom=focus?222:438,y=bottom-8;c.save();box(0,65,320,bottom-65,'#dce5ee');c.clip()
 for(let m of threads[chat].slice().reverse()){
 let lines=wrap(m.body,212),w=Math.max(...lines.map(l=>c.measureText(l).width))+27,h=lines.length*19+13,x=m.mine?309-w:11
 y-=h+7;let top=y+offset
 let col=m.mine?['#ddffb1','#91e74e','#75cd38']:['#fff','#eee','#ccc']
 box(x,top+1,w,h,'#0005',15);box(x,top,w,h,grad(top,h,...col),15)
 lines.forEach((l,j)=>txt(l,x+13,top+16+j*19,16,'black',400,'left'))
 }
 limit=Math.max(0,76-y);c.restore()
 bar(names[chat],'Messages',()=>{blur();chat=-1;page=0;input=''})
 box(0,bottom,320,42,grad(bottom,42,'#ebeff2','#9fa9b4'));box(6,bottom+6,241,30,'#fff',15)
 txt(input.slice(-26)+(focus?'|':'' )||'Text Message',16,bottom+22,16,input?'black':'#aaa',400,'left',220)
 target(0,bottom,248,42,()=>edit(input));btn(250,bottom+6,66,30,'Send',send,green)
 if(focus)keyboard()
}
function landscape(i,y,h){
 c.save();c.translate(0,y);c.scale(1,h/400)
 let sky=['#036db7','#33194c','#e06959','#003655','#405082','#628989'][i%6]
 box(0,0,320,400,grad(0,280,sky,'#ffdda9'));dot(80+i%4*49,130-i%3*20,34,'#ffebaa')
 for(let j=0;j<3;j++){
 let p='M0 400'
 for(let x=0;x<=320;x+=2)p+='L'+x+' '+(169+j*29+36*Math.sin(i+x*.021+j*3)+8*Math.sin(x*.08)+Math.sin(x*13)*3)
 path(p+'L320 400',['#64657d','#394766','#132338'][j])
 }
 box(0,239,320,161,grad(239,161,'#cea98d',sky,'#101c31'))
 for(let j=0;j<90;j++)box(78+i%4*49+Math.sin(j*40)*j/2,240+j*1.7,2+j*.19,.9,'#ffeeaf88')
 c.restore()
}
function calendar(){
 bar('Calendar','Today',()=>{month=new Date();selected=month.getDate()})
 function step(k){month=new Date(month.getFullYear(),month.getMonth()+k,1);selected=1}
 btn(6,73,36,30,'◀',()=>step(-1));btn(278,73,36,30,'▶',()=>step(1))
 txt(month.toLocaleDateString('en-US',{month:'long',year:'numeric'}),160,89,21,'#33445b')
 ;['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((s,j)=>txt(s,j*45.7+23,119,13,'#43576e'))
 let first=new Date(month.getFullYear(),month.getMonth(),1).getDay()
 for(let n=1;n<=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();n++){
 let k=n+first-1,x=k%7*45.7,y=133+Math.floor(k/7)*43
 box(x,y,45,42,grad(y,42,...(n===selected?blue:['#fff','#c5cfdb'])))
 txt(n,x+22,y+22,21,n===selected?'white':'#354765');target(x,y,45,42,()=>selected=n)
 }
 txt('No events',160,428,18,'#67717f')
}
function gallery(){
 if(photo<0){bar('Camera Roll');photos.slice(-20).forEach((p,j)=>{
 let x=4+j%4*79,y=70+Math.floor(j/4)*79
 c.save();c.translate(x,y);c.scale(.23,.184);landscape(p,0,400);c.restore()
 target(x,y,75,75,()=>photo=photos.slice(-20)[j])
 })}else{landscape(photos[photo],65,415);bar((photo+1)+' of '+photos.length,'Photos',()=>photo=-1,'Next',()=>photo=(photo+1)%photos.length)}
}
function cameraApp(){
 landscape(photos.length,20,400);box(0,420,320,60,grad(420,60,'#bbb','#666'))
 btn(10,430,70,40,'Photos',()=>open(2));btn(112,426,96,48,'◉',()=>{photos.push(photos.length);tone(100,.16,0,'sawtooth');notify('Saved to Camera Roll')},blue,30)
}
function calculator(){
 box(0,20,320,460,'#202022');box(9,29,302,80,grad(29,80,'#919682','#e9edd5'),6);txt(calc,300,73,53,'black',400,'right',280)
 function press(a){
 tone(600,.03)
 let n=Number(calc)
 if(a==='C'){op='';calc='0';replace=false}
 else if(a==='±')calc=String(-n)
 else if(a==='%')calc=String(n/100)
 else if(/[0-9.]/.test(a)){
 if(replace||calc==='Error')calc='0'
 replace=false
 if(a==='.'&&calc.includes('.'))return
 if(calc.length<11)calc=(calc==='0'&&a!=='.'?'':calc)+a
 }else{
 if(op&&!replace){n=({'+':operand+n,'−':operand-n,'×':operand*n,'÷':operand/n})[op];calc=Number.isFinite(n)?String(+n.toPrecision(10)):'Error'}
 operand=n;op=a==='='?'':a;replace=true
 }
 }
 ;['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','','.','='].forEach((a,j)=>{
 if(a)btn(8+j%4*77,119+Math.floor(j/4)*71,a==='0'?149:72,65,a,()=>press(a),j%4===3?['#ffcb76','#f88b00','#cd6200']:j<3?red:['#999','#595959','#333'],30)
 })
}
function noteApp(){
 if(!page){bar('Notes',null,null,'+',()=>{notes.unshift('');page=1;save();edit()})
 notes.slice(0,8).forEach((s,j)=>row(65+j*50,s.slice(0,25)||'New Note','',()=>{page=j+1;edit(s)},50));return}
 bar('Notes','All Notes',()=>{page=0;blur()},'Delete',()=>{notes.splice(page-1,1);page=0;blur();save()})
 box(0,65,320,415,'#fff5aa');for(let j=0;j<16;j++)box(0,94+j*26,320,1,'#a6b4bb')
 wrap(input+(focus?'|':''),280,18).slice(-15).forEach((s,j)=>txt(s,19,84+j*26,18,'#282725',400,'left'))
 target(0,65,320,415,()=>edit(input))
}
function dial(){
 if(call){
 box(0,20,320,460,grad(20,460,'#426583','#061728'));txt(input,160,110,32);txt(page===2?'Simulated FaceTime':'Simulated call',160,166);if(page===2)landscape(2,218,172);const elapsed=Math.floor((Date.now()-call)/1000);txt([Math.floor(elapsed/60),elapsed%60].map(v=>String(v).padStart(2,'0')).join(':'),160,198)
 btn(46,408,228,56,'End Call',()=>{call=0;page=0;input='';tone(300)},red,23);return
 }
 if(page){bar('Contacts','Keypad',()=>page=0);names.forEach((n,i)=>row(65+i*64,n,'(206) 555-010'+i,()=>{input=n;page=0}));return}
 box(0,20,320,460,'#131a23');txt(input,160,65,31)
 ;[...'123456789*0#'].forEach((n,j)=>{
 let x=4+j%3*105,y=109+Math.floor(j/3)*71
 btn(x,y,102,69,n,()=>{input+=n;tone([697,770,852,941][Math.floor(j/3)],.2);tone([1209,1336,1477][j%3],.2)},['#475367','#202b3d','#111722'],32)
 txt(['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ','','+',''][j],x+51,y+58,10)
 })
 btn(4,399,85,65,'Contacts',()=>page=1);btn(92,399,136,65,'Call',()=>{if(input){call=Date.now();tone(440,.6)}},green,24);btn(231,399,85,65,'⌫',()=>input=input.slice(0,-1),blue,25)
}
function clock(){
 bar(page?'Stopwatch':'World Clock',null,null,page?'Clocks':'Timer',()=>page=1-page)
 if(page){let elapsed=stopwatch+(started?Date.now()-started:0)
 txt(new Date(elapsed).toISOString().slice(11,22),160,179,44,'black',400)
 btn(22,270,130,55,started?'Stop':'Start',()=>{if(started){stopwatch=elapsed;started=0}else started=Date.now()},started?red:green)
 btn(168,270,130,55,'Reset',()=>started=stopwatch=0);return}
 ;['America/Los_Angeles','America/New_York','Europe/London','Europe/Paris','Asia/Tokyo'].forEach((tz,j)=>{
 let y=65+j*82;box(0,y,320,81,grad(y,81,'#444','#151515'))
 txt(['Seattle','New York','London','Paris','Tokyo'][j],16,y+41,22,'white',600,'left')
 txt(now.toLocaleTimeString('en-US',{timeZone:tz,hour:'numeric',minute:'2-digit'}),301,y+41,20,'white',400,'right')
 })
}
const music=['Pacific Morning','Neon Lights','After the Rain']
setInterval(()=>{
 if(!playing)return
 let n=[[0,7,12,16,14,12,7,4,5,12,16,19,16,12,9,7],[0,3,7,10,12,10,7,3,-2,2,5,9,10,9,5,2],[12,9,5,0,2,5,9,14,11,7,4,0,-1,4,7,11]][track][beat%16]
 tone(220*2**(n/12),.54,0,'triangle',true);if(beat%4===0)tone(110*2**(n/12),.8,0,'sine',true)
 beat++;refresh=true
},235)
function player(){
 if(!page){bar('Songs',null,null,playing?'Playing':null,()=>page=1);music.forEach((s,j)=>row(65+j*60,s,'iPhone Sessions',()=>{track=j;beat=0;playing=true;page=1}));return}
 bar(music[track],'Songs',()=>page=0);landscape(track,65,300)
 box(0,365,320,115,grad(365,115,'#60636a','#101114'))
 box(15,379,290,4,'#888');box(15,379,290*(beat%256)/256,4,'white')
 ;['◀◀',playing?'Ⅱ':'▶','▶▶'].forEach((s,j)=>{txt(s,65+j*95,427,28);target(18+j*95,392,94,74,()=>{if(j===1)playing=!playing;else{track=(track+j+2)%3;beat=0}})})
}
function other(){
 switch(app){
 case 4:
 bar('YouTube',page?'Videos':null,()=>page=0)
 if(!page)['Sunset on the Sound','Moonrise','Golden Hour'].forEach((n,j)=>row(65+70*j,n,'Landscape • Tap to play',()=>page=j+1))
 else{landscape(page,100,300);dot(110+70*Math.sin(Date.now()/2200),167,8,'#fff9');btn(80,410,160,45,'Stop',()=>page=0)}break
 case 5:
 bar('Stocks');['AAPL','GOOG','YHOO'].forEach((s,i)=>row(65+i*55,s,['122.04   +1.15','522.70   −2.61','27.13   +0.19'][i],()=>stock=i,55))
 box(0,230,320,250,grad(230,250,'#244b7a','#001024'));txt(['Apple','Google','Yahoo!'][stock]+' · 2007 demo',160,258)
 for(let j=0;j<9;j++)box(0,288+j*21,320,1,'#fff3')
 let p='M0 412';for(let x=0;x<=320;x+=4)p+='L'+x+' '+(407+Math.sin(x*.08+stock)*21+Math.cos(x*41)*10-x*(.26-stock*.14));line(p,'#8bd9ff',2);break
 case 6:
 bar('Maps','−',()=>page=Math.max(-2,page-1),'+',()=>page=Math.min(4,page+1))
 box(0,65,320,415,'#ece5d4');c.save();c.beginPath();c.rect(0,65,320,415);c.clip();c.translate(160,260);c.scale(1.2**page,1.2**page);c.rotate(.44)
 for(let j=-500;j<=500;j+=35){box(-500,j,1000,5,'white');box(j,-500,5,1000,'white')}
 path('M-480 -500H-190L-115 -60L-46 100L-130 500H-480','#94ccea');line('M90 -500L45 -100L80 200L30 500','#efb749',9)
 c.restore();txt('Seattle',160,283,22,'#505154');txt('📍',160,241,35);break
 case 7:
 box(0,20,320,460,grad(20,460,'#142d51','#4899e4','#112d54'));txt(['Seattle','San Francisco','New York'][city],160,68,28)
 txt(['☀️','🌤️','🌧️'][city],80,155,76);txt([73,67,81][city]+'°',227,154,68)
 for(let j=0;j<5;j++){let y=217+j*43;box(0,y,320,42,'#0003');txt(['MON','TUE','WED','THU','FRI'][j],50,y+22,16);txt(j%2?'☀️':'🌤️',148,y+22,24);txt((70+city+j)+'°    '+(56+j)+'°',248,y+22)}
 txt('‹     Sample forecast     ›',160,456,14);target(0,20,320,460,()=>city=(city+1)%3);break
 case 11:
 bar('Settings');row(65,'Wi-Fi',wifi?'On':'Off',()=>wifi=!wifi);row(124,'Sounds',silent?'Silent':'Ringer on',()=>hardware('mute'));row(183,'Brightness',Math.round(brightness*100)+'%',()=>brightness=brightness<=.5?1:brightness-.25);row(242,'About',version+'  •  '+capacity+' GB',()=>notify(model+'  •  Model '+serial));break
 case 13:
 bar(page?'Mail':'Inbox',page?'Inbox':null,()=>page=0)
 if(!page)names.forEach((n,j)=>row(65+j*65,n,threads[j][0].body,()=>page=j+1))
 else{box(0,65,320,415,'white');txt('From: '+names[page-1],16,95,18,'#234',600,'left');txt(threads[page-1][0].body,16,160,16,'#333',400,'left',283);btn(70,400,180,43,'Reply by text',()=>{let i=page-1;open(0);conversation(i)})}break
 case 14:
 bar('Safari',page?'Back':null,()=>{page=0;input=''},'Go',()=>{blur();page=1})
 box(6,70,308,32,'white',15);txt((input||'Search local pages')+(focus?'|':''),16,87,16,'#345',400,'left',280);target(0,65,320,43,()=>edit(input))
 if(!page)['iPhone','Seattle','Music'].forEach((s,j)=>row(111+j*59,s,'Offline bookmark',()=>{input=s;page=1}))
 else{box(0,110,320,370,'white');let i=['iphone','seattle','music'].findIndex(s=>input.toLowerCase().includes(s));txt(input,160,145,28,'#333');landscape(i+1,179,174);wrap(['A phone, a widescreen iPod, and an internet communicator. Introduced in 2007.','Explore the waterfront, Pike Place Market and the ferries of Puget Sound.','Open iPod to listen to three original instrumental loops.'][i]||'No matching offline page. Try iPhone, Seattle or Music.',273).forEach((s,j)=>txt(s,20,380+j*22,16,'#222',400,'left'))}
 }
}
let download=null,heading=0,roll=5,degrees=20,memoStart=0,memoDuration=0,playStart=0
function store(){
 bar('App Store')
 box(0,65,320,415,'white')
 box(0,65,320,46,grad(65,46,'#495b78','#172941'))
 txt('Featured',14,88,20,'white',700,'left');txt('Local demos',302,88,13,'#c7d9ee',500,'right')
 catalog.forEach((id,j)=>{
 let y=111+79*j
 icon(id,10,y+10,now)
 txt(apps[id],78,y+26,18,'#14233b',700,'left')
 txt(['Screen flashlight','Roll a die','Temperature','One octave'][j],78,y+50,13,'#657489',400,'left')
 box(0,y+78,320,1,'#ccd3db')
 if(download?.id===id){
 txt('Loading…',265,y+30,13,'#334967')
 box(226,y+46,78,7,'#c3c9d1',3);box(226,y+46,78*(Date.now()-download.start)/1250,7,'#2083de',3)
 }else if(installed.includes(id))btn(224,y+22,82,34,'OPEN',()=>open(id))
 else btn(224,y+22,82,34,page===id?'INSTALL':'FREE',()=>{
 if(download)return notify('Finishing another download')
 if(page!==id){page=id;return}
 download={id,start:Date.now()};page=0
 },page===id?green:blue,13)
 })
 txt('Hold a Home screen icon to delete downloads.',160,455,13,'#50647b',400)
}
function voiceMemos(){
 bar('Voice Memos')
 box(0,65,320,415,grad(65,415,'#384859','#0e1013'))
 let elapsed=memoStart?Date.now()-memoStart:playStart?Date.now()-playStart:memoDuration
 txt('Simulated recording',160,103,17)
 for(let j=0;j<54;j++){
 let h=4+Math.abs(Math.sin(j*23+elapsed/240)*Math.cos(j/8))*58
 box(26+j*5,208-h,3,2*h,'#8bd3fd')
 }
 txt((elapsed/1000).toFixed(1)+' s',160,305,25)
 btn(25,363,128,52,memoStart?'Stop':'Record',()=>{
 if(memoStart){memoDuration=Date.now()-memoStart;memoStart=0}
 else{playStart=0;memoStart=Date.now()}
 },red)
 btn(167,363,128,52,playStart?'Stop':'Play',()=>{
 if(!memoDuration||memoStart)return notify('Record a sample first')
 playStart=playStart?0:Date.now()
 })
 txt('Demo tones only • No microphone',160,449,14,'#bac9d9')
}
function extraApp(){
 switch(app){
 case 16:
 if(!page){
 bar('Contacts');names.forEach((n,j)=>row(65+j*60,n,'(206) 555-010'+j,()=>page=j+1))
 }else{
 let j=page-1
 bar(names[j],'Contacts',()=>page=0)
 row(65,'Call mobile','(206) 555-010'+j,()=>{open(12);input=names[j];call=Date.now()})
 row(124,'Send Message','',()=>{open(0);conversation(j)})
 if(four)row(183,'FaceTime','Simulated video call',()=>{open(12,2);input=names[j];call=Date.now()})
 }break
 case 17:
 bar('iTunes',null,null,'iPod',()=>open(15))
 music.forEach((s,j)=>row(65+j*60,s,playing&&track===j?'Playing • Tap to pause':'iPhone Sessions • Preview',()=>{
 if(playing&&track===j)playing=false
 else{track=j;beat=0;playing=true}
 }));break
 case 18:store();break
 case 19:
 box(0,20,320,460,grad(20,460,'#463521','#110c08'))
 dot(160,210,145,'#be9d65');dot(160,210,140,'#131315')
 c.save();c.translate(160,210);c.rotate(-heading*Math.PI/180)
 for(let j=0;j<72;j++){box(-1,-135,2,j%3?6:13,'#ddd');if(j%18===0)txt('NESW'[j/18],0,-101,25,j?'white':'#f33');c.rotate(Math.PI/36)}
 path('M0 -88L-10 0H10','#d22');path('M0 88L-10 0H10','white');dot(0,0,6,'#c9a057');c.restore()
 txt(heading+'°  '+['N','NE','E','SE','S','SW','W','NW'][heading/45],160,390,26)
 btn(20,409,65,43,'−45°',()=>heading=(heading+315)%360)
 btn(235,409,65,43,'+45°',()=>heading=(heading+45)%360)
 txt('Demo heading',160,430,14);break
 case 20:voiceMemos();break
 case 21:
 box(0,20,320,460,grad(20,460,'#48494d','#191a1c'))
 bar('Utilities',null,null,'Done',()=>open(-1))
 utilities.forEach((id,j)=>tile(id,11+80*j,94));break
 case 22:
 box(0,20,320,460,page?'white':'#17191e')
 btn(85,372,150,56,page?'Turn Off':'Turn On',()=>page=1-page,page?red:green);break
 case 23:
 bar('Dice');box(0,65,320,415,grad(65,415,'#276953','#0a322b'))
 box(70,130,180,180,'white',24)
 for(let j of [[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][roll-1])dot(110+j%3*50,170+Math.floor(j/3)*50,14,'#18202a')
 btn(60,368,200,58,'Roll',()=>{roll=1+Math.floor(Math.random()*6);tone(150,.12)},green);break
 case 24:
 bar('Temperature');txt(degrees+' °C',160,165,48,'#26425a');txt((degrees*1.8+32).toFixed(1)+' °F',160,252,42,'#26425a')
 ;[-10,-1,1,10].forEach((v,j)=>btn(8+77*j,357,73,54,(v>0?'+':'')+v,()=>degrees+=v));break
 case 25:
 bar('Piano');box(0,65,320,415,'#19191a')
 ;[0,2,4,5,7,9,11,12].forEach((n,j)=>btn(40*j,110,40,335,'CDEFGABC'[j],()=>tone(261.63*2**(n/12),1,0,'triangle',true),['#fff','#eee','#888']))
 ;[1,3,null,6,8,10].forEach((n,j)=>{if(n)btn(28+j*40,110,25,191,'',()=>tone(261.63*2**(n/12),1,0,'triangle',true),['#444','#222','#000'])});break
 }
}
function lock(){
 if(!shutdown){
 landscape(3,20,460);box(0,20,320,102,'#0006');txt(time().split(' ')[0],160,61,60,'white',300)
 txt(now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),160,102,17)
 }else btn(30,400,260,53,'Cancel',()=>shutdown=false)
 let y=shutdown?21:384
 box(0,y,320,96,grad(y,96,'#555b','#111d'));box(17,y+21,286,54,'#101010',13)
 txt(shutdown?'slide to power off':'slide to unlock',189,y+48,21,'#ccc',400)
 btn(20+slider,y+23,68,50,'➜',()=>{},shutdown?red:['#fff','#bbb','#999'],30)
}
export function draw(){
 let t=Date.now(),a=Math.min(1,(performance.now()-animation)/245)
 if(download&&t-download.start>=1250){
 installed.push(download.id);save();springPage=pageCount()-1
 download=null;refresh=true;tone(880)
 }
 if(playStart&&t-playStart>=memoDuration){playStart=0;refresh=true}
 if(playStart&&t-last>=50)tone(380+120*Math.sin((t-playStart)/240),.09,0,'sine',true)
 for(let p of pending)if(p.due<=t)receive(p)
 if(volumeUntil&&t>=volumeUntil){volumeUntil=0;refresh=true}
 if(banner&&t>expiry){banner='';refresh=true}
 if(!refresh&&a===1&&t-last<(editing||download||memoStart||playStart||app===8&&started||app===4&&page?50:1000))return
 last=t;refresh=a<1;targets=[];now=new Date()
 box(0,0,320,480,'#040507')
 if(!sleep){
 if(locked||shutdown)lock()
 else if(app<0)home()
 else{
 c.save()
 if(a<1){let s=1-(1-a)**3;c.translate(origin[0]*(1-s),origin[1]*(1-s));c.scale(s,s)}
 box(0,20,320,460,'#c8d1dc')
 if(app>=16)extraApp()
 else [messages,calendar,gallery,cameraApp,other,other,other,other,clock,calculator,noteApp,other,dial,other,other,player][app]()
 c.restore()
 }
 status()
 if(banner){box(6,25,308,52,'#102246ee',9);txt(banner,160,52,16,'white',600,'center',292);target(6,25,308,52,()=>{if(alert>=0&&!locked){open(0);conversation(alert)}banner=''})}
 if(volumeUntil&&!shutdown)volumeHUD()
 if(deleting!==null)deleteDialog()
 if(brightness<1)box(0,0,320,480,'rgba(0,0,0,'+(1-brightness)+')')
 }
 return {silent}
}

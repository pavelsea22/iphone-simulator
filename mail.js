import {box,c,dot,grad,txt} from './display'
import {screenHeight as H,notch,flat,fiveC} from './models'

const account='me@example.com'
const folders=['Inbox','Drafts','Sent','Trash']
const fields=['to','subject','body']
const modern=flat||fiveC
const bottom=H-(notch?22:0)
const blue='#175caa',ink='#172334',gray='#687785'
const label=(s,x,y,size=15,color=ink,weight=400,width=288)=>txt(s,x,y,size,color,weight,'left',width)
const stamp=t=>new Date(t).toLocaleDateString('en-US',{month:'short',day:'numeric'})
const subject=m=>m.subject.trim()||'(No Subject)'
const filled=m=>fields.some(k=>m[k].trim())

// This mailbox is entirely local. No network, mailto or Messages transport.
export function createMail({stored,contactCount,contacts,save,edit,blur,bar,btn,red,row,wrap,target,notify}){
 const messages=stored??[]
 const letters=[
  ['Saturday jam','I just finished a new tune. Want to come over on Saturday and help me pick a name for it?'],
  ['Waterfront photos','I took a photo of an orca from the ferry! Want to bring your camera next time?'],
  ['Pizza tonight?','I’m making pizza tonight. What toppings should I put on your half?'],
  ['A song for the ferry','I made up a tune that sounds like a ferry horn. Can you help me write a silly chorus for it?'],
  ['Orca spotting','I saw two tall fins from the ferry, then a little one! Which animal should we look for on our next trip?'],
  ['Cookie experiment','I baked star cookies and moon cookies. The moons disappeared first! Which shape should I try next?']
 ]
 function welcome(i,time=Date.now()){
  const {name,email}=contacts[i]
  const [subject,body]=letters[i]??['Hello from '+name,'Hi! It’s '+name+'. Thanks for adding me to your contacts. What’s the most fun thing you did today?']
  const from=email||'contact'+(i+1)+'@example.com'
  return {folder:'Inbox',from,senderName:name,to:account,subject,body,time,unread:i===0||i>=3}
 }
 // Contacts are append-only. Older mailboxes already received the first
 // three letters, even if the user has since permanently deleted them.
 const first=contactCount??(stored?3:0)
 for(let i=first;i<contacts.length;i++)messages.push(welcome(i,Date.now()-i*86400000))
 let view='list',folder='Inbox',current,draft,field,scroll=0,limit=0
 const count=f=>messages.filter(m=>m.folder===f&&(f!=='Inbox'||m.unread)).length
 const display=email=>contacts.find(p=>p.email&&p.email.toLowerCase()===email.toLowerCase())?.name||email
 function show(next){
  blur();view=next;scroll=limit=0
 }
 function reset(){
  folder='Inbox';current=draft=null;show('list')
 }
 function list(){current=draft=null;show('list')}
 function read(m){
  if(m.folder==='Drafts')return compose(m)
  current=m;m.unread=false;save();show('read')
 }
 function select(key){
  field=key;edit(draft[key])
  scroll=key==='body'?Infinity:0
 }
 function compose(m,forward=false){
  if(m?.folder==='Drafts')draft=m
  else{
   draft={folder:'Drafts',from:account,to:'',subject:'',body:'',time:Date.now()}
   if(m){
    if(!forward)draft.replyTo=m.time
    draft.to=forward?'':m.from===account?m.to:m.from
    draft.subject=forward?'Fwd: '+subject(m):'Re: '+subject(m).replace(/^re:\s*/i,'')
    draft.quote=stamp(m.time)+', '+m.from+' wrote:\n'+m.body+(m.quote?'\n'+m.quote:'')
   }
  }
  show('compose');select(draft.to?'body':'to')
  if(m&&m.folder!=='Drafts')persist()
 }
 function persist(){
  const index=messages.indexOf(draft)
  if(index>=0)messages.splice(index,1)
  if(filled(draft)){draft.time=Date.now();messages.unshift(draft)}
  save()
 }
 function change(value){
  draft[field]=field==='body'?value.slice(0,5000):value.replace(/[\r\n]/g,' ').slice(0,200)
  if(field==='body')scroll=Infinity
  persist()
  return draft[field]
 }
 function enter(){
  if(field==='body')return change(draft.body+'\n')
  select(fields[fields.indexOf(field)+1])
  return draft[field]
 }
 function send(){
  const to=draft.to.trim()
  if(!/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(to)){select('to');notify('Enter a valid email address');return}
  if(!draft.subject.trim()&&!draft.body.trim()){select('body');notify('Add a subject or message');return}
  const original=messages.find(m=>m.time===draft.replyTo)
  if(original)original.answered=true
  draft.to=to;draft.folder='Sent';persist()
  folder='Sent';list();notify('Sent in simulator')
 }
 function remove(m){
  const i=messages.indexOf(m)
  if(i>=0)messages.splice(i,1)
  save();list()
 }
 function move(){
  if(folder==='Trash'){current.folder=current.previous;delete current.previous}
  else{current.previous=folder;current.folder='Trash'}
  save();list()
 }
 function viewport(top,end,height,draw){
  limit=Math.max(0,height-(end-top));scroll=Math.min(scroll,limit)
  c.save();c.beginPath();c.rect(0,top,320,end-top);c.clip()
  draw(top-scroll);c.restore()
 }
 function swipe(start,end){
  if(!limit||end.y===undefined||start.y<65)return
  scroll=Math.max(0,Math.min(limit,scroll+(start.mailY??start.y)-end.y))
  start.mailY=end.y
 }
 function mailbox(){
  bar(folder,'Mailboxes',()=>show('folders'),'Compose',()=>compose())
  const items=messages.filter(m=>m.folder===folder)
  if(!items.length)txt('No Mail',160,H/2,21,gray,400)
  const h=Math.min(77,Math.floor((bottom-65)/6))
  viewport(65,bottom,items.length*h,top=>items.forEach((m,i)=>{
   const y=top+i*h
   if(y+h<=65||y>=bottom)return
   const sender=m.from===account?m.to:m.from
   if(m.unread)dot(10,y+16,5,'#198cf6')
   label(m.senderName||display(sender)||'(No Recipient)',21,y+16,17,ink,700,213)
   txt(stamp(m.time),305,y+16,13,blue,400,'right',68)
   label((m.answered?'↩ ':'')+subject(m),21,y+37,15,ink,500,266)
   const preview=m.body.replace(/\s+/g,' ')
   label(preview.slice(0,37)+(preview.length>37?'…':''),21,y+56,14,gray,400,271)
   txt('›',305,y+40,23,'#a3abb4');box(0,y+h-1,320,1,'#ccd3db')
   const start=Math.max(y,65)
   target(0,start,320,Math.min(y+h,bottom)-start,()=>read(m))
  }))
 }
 function lines(m){
  return (m.body+(m.quote?'\n\n'+m.quote:'')).split('\n').flatMap(s=>wrap(s,286,16))
 }
 function reader(){
  const m=current,trash=folder==='Trash'
  bar('Message',folder,list,trash?'Restore':'Trash',move)
  const text=lines(m),end=bottom-54
  viewport(65,end,121+text.length*21,y=>{
   label('From',14,y+19,14,gray);label(m.from,64,y+19,15,blue,500,241)
   label('To',14,y+44,14,gray);label(m.to,64,y+44,15,blue,500,241)
   box(14,y+61,292,1,'#d8dce0')
   label(subject(m),14,y+81,18,ink,700,220)
   txt(stamp(m.time),305,y+81,13,gray,400,'right',67)
   text.forEach((s,i)=>label(s,15,y+114+i*21,16,ink))
  })
  box(0,end,320,H-end,modern?'#f1f4f7':grad(end,54,'#c3cfde','#8299b9'))
  if(trash)btn(65,end+7,190,39,'Delete Forever',()=>show('delete'),red)
  else{
   btn(9,end+7,96,39,'Reply',()=>compose(m))
   btn(112,end+7,96,39,'Forward',()=>compose(m,true))
   if(folder==='Inbox')btn(215,end+7,96,39,'Unread',()=>{m.unread=true;save();list()})
   else btn(215,end+7,96,39,'Compose',()=>compose())
  }
 }
 function composer(focused){
  bar('New Message','Cancel',()=>filled(draft)?show('cancel'):list(),'Send',send)
  const end=focused?H-216:bottom
  for(const [i,key] of ['to','subject'].entries()){
   const y=65+i*38,x=i?81:41
   label(i?'Subject':'To',12,y+20,14,gray)
   label(draft[key]+(focused&&field===key?'|':''),x,y+20,15,i?ink:blue,400,i?228:229)
   box(12,y+37,308,1,'#ccd3db')
   target(0,y,i?320:274,38,()=>select(key))
  }
  txt('+',295,84,25,blue);target(274,65,46,38,()=>show('picker'))
  const body=lines({...draft,body:draft.body+(focused&&field==='body'?'|':''),quote:''})
  const quote=draft.quote?draft.quote.split('\n').flatMap(s=>wrap(s,270,14)):[]
  // Follow the insertion point without scrolling past it into quoted mail.
  if(scroll===Infinity)scroll=Math.max(0,body.length*21+16-(end-141))
  viewport(141,end,body.length*21+25+quote.length*18,y=>{
   body.forEach((s,i)=>label(s,15,y+18+i*21,16,ink))
   if(quote.length){
    const top=y+body.length*21+20
    box(15,top,2,quote.length*18,'#7298d1')
    quote.forEach((s,i)=>label(s,23,top+9+i*18,14,blue,400,276))
   }
  })
  target(0,141,320,end-141,()=>select('body'))
 }
 function draw(focused){
  box(0,65,320,H-65,'white')
  if(view==='list')mailbox()
  else if(view==='read')reader()
  else if(view==='compose')composer(focused)
  else if(view==='folders'){
   bar('Mailboxes','Inbox',()=>{folder='Inbox';list()},'Compose',()=>compose())
   folders.forEach((f,i)=>row(65+59*i,f,f==='Inbox'?count(f)+' unread':String(count(f)),()=>{folder=f;list()}))
   txt('Simulated account • '+account,160,329,14,gray)
  }else if(view==='picker'){
   bar('Contacts','Cancel',()=>show('compose'))
   const people=contacts.filter(p=>p.email)
   viewport(65,bottom,people.length*55,top=>people.forEach((p,i)=>{
    const y=top+i*55
    if(y+55<=65||y>=bottom)return
    label(p.name,15,y+17,16,ink,600);label(p.email,15,y+38,14,blue)
    box(0,y+54,320,1,'#ddd')
    target(0,Math.max(y,65),320,Math.min(55,y+55-65),()=>{
     draft.to=p.email;persist();show('compose');select(draft.subject?'body':'subject')
    })
   }))
  }else{
   const cancel=view==='cancel'
   bar(cancel?'New Message':'Trash')
   txt(cancel?'Save this draft?':'Delete this email forever?',160,133,18,ink)
   if(cancel)btn(25,172,270,44,'Save Draft',()=>{persist();list()})
   btn(25,228,270,44,cancel?'Discard Draft':'Delete Forever',()=>remove(cancel?draft:current),red)
   btn(25,284,270,44,cancel?'Keep Writing':'Cancel',()=>show(cancel?'compose':'read'))
  }
 }
 return {messages,addContact(){messages.unshift(welcome(contacts.length-1))},reset,draw,change,enter,swipe,composeTo(email){compose();change(email);select('subject')},
  get addressing(){return field==='to'},get unread(){return count('Inbox')},get returnKey(){return field==='body'?'return':'Next'}}
}

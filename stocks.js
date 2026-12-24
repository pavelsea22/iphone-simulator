import {c,box,grad,txt,line,dot} from './display'
import {year,iosMajor,screenHeight as H,notch} from './models'
import {liquid,glass} from './glass'

// Offline sample prices, independent of any actual trading session.
export const quotes=[
 ['AAPL','122.04','+1.15','Apple Inc.', '1.86T'],
 ['GOOG','522.70','−2.61','Google', '355B'],
 ['YHOO','27.13','+0.19','Yahoo!', '27B'],
 ['MSFT','42.65','+0.69','Microsoft','351B'],
 ['AMZN','315.08','−4.50','Amazon.com','146B'],
 ['INTC','32.87','−0.17','Intel','161B'],
 ['DIS','98.28','+1.04','Walt Disney','163B'],
 ['NVDA','117.03','+2.36','NVIDIA','2.86T'],
 ['ADBE','310.20','−1.90','Adobe','137B'],
 ['SBUX','76.98','+0.86','Starbucks','88B']
]
const classic=year<2013,modern=iosMajor>=12
const ranges=classic?['1d','1w','1m','3m','6m','1y','2y']:['1D','1W','1M','3M','6M','1Y','2Y','5Y']
const available=quotes.map((_,i)=>i).filter(i=>i!==2||year<2017)
const green=classic?'#44942a':'#21c568',red=classic?'#cf2820':'#ff454e'
const color=i=>quotes[i][2][0]==='+'?green:red
const change=i=>Number(quotes[i][2].replace('−','-'))
const percent=i=>(change(i)>0?'+':'')+(100*change(i)/(+quotes[i][1]-change(i))).toFixed(2)+'%'
function series(i,r){
 let seed=91+i*474+r*211,price=+quotes[i][1],values=[price]
 for(let n=1;n<=72;n++){
  seed=seed*16807%2147483647
  values.unshift(values[0]+price*(seed/2147483647-.5)*.008*(1+r))
 }
 const diff=price-change(i)-values[0]
 return values.map((v,j)=>v+(r===0?diff*(1-j/72):0))
}
export function createStocks({target,pointTarget,save,edit,blur,data}){
 let list=available.slice(0,6)
 if(Array.isArray(data.watchlist)&&data.watchlist.length&&data.watchlist.every(i=>available.includes(i)))list=data.watchlist
 let page=1,panelTop=0,editTop=0,canReorder=false
 let stock=list[0],range=0,unit=0,detail=false,managing=false,offset=0,cursor=null,chartTop=0,chartEnd=0,limit=0
 function select(i){stock=i;cursor=null;detail=modern;managing=false;offset=0;blur()}
 function graph(i,x,y,w,h,mini=false){
  const points=series(i,mini?0:range),min=Math.min(...points),max=Math.max(...points)
  const X=j=>x+j*w/72,Y=j=>y+h-(points[j]-min)/(max-min)*h
  const ink=classic?'white':modern?color(i):'#64c8ff'
  if(!mini){
   chartTop=y;chartEnd=y+h
   for(let n=0;n<5;n++){
    box(x,y+h*n/4,w,.6,'#ffffff42')
    txt((max-(max-min)*n/4).toFixed(2),314,y+h*n/4,10,'#ccc',500,'right',40)
   }
   for(let n=1;n<6;n++)box(x+w*n/6,y,.5,h,'#ffffff20')
  }
  c.beginPath()
  points.forEach((_,j)=>c.lineTo(X(j),Y(j)))
  c.strokeStyle=ink;c.lineWidth=mini?1.2:1.7;c.stroke()
  c.lineTo(x+w,y+h);c.lineTo(x,y+h);c.closePath()
  c.fillStyle=grad(y,h,classic?'#bccfff66':ink+'55','#ffffff00');c.fill()
  if(mini)return
  if(classic)for(let j=0;j<72;j++)box(X(j),y+h+15,1.5,-(2+Math.abs(points[j+1]-points[j])/(max-min)*30),'#ffffffaf')
  if(cursor!==null){
   const a=X(cursor),b=Y(cursor)
   box(a,y,1,h,'#ffcb32');dot(a,b,4,'#ffcb32')
   box(Math.max(1,Math.min(218,a-26)),y-8,53,16,'white',3)
   txt(points[cursor].toFixed(2),Math.max(27,Math.min(244,a)),y,11,'#111')
  }
  pointTarget(x,y,w,h,px=>cursor=cursor===null?index(px):null)
 }
 function index(x){return Math.min(72,Math.max(0,Math.round((x-8)*72/259)))}
 function badge(i,y){
  const q=quotes[i],ink=color(i)
  box(234,y-12,79,24,classic?grad(y-12,24,ink===red?'#fe7974':'#91d36b',ink,ink):ink,5)
  txt([q[2],percent(i),q[4]][unit],307,y,14,'white',600,'right',70)
  target(231,y-18,89,36,()=>unit=(unit+1)%3)
 }
 function editor(input,focus){
  const top=notch?52:42
  editTop=top+65;canReorder=!input
  txt('Watchlist',160,top,19);txt('Done',283,top,16,'#58afff')
  target(240,22,80,50,()=>{managing=false;offset=0;blur()})
  box(10,top+23,300,34,'#333337',liquid?17:9)
  txt(input||'Search symbol or company',22,top+40,15,input?'white':'#aaa',400,'left',270)
  target(10,top+23,300,34,()=>{offset=0;edit(input)})
  const matches=[...list,...available.filter(i=>!list.includes(i))].filter(i=>(quotes[i][0]+' '+quotes[i][3]).toLowerCase().includes(input.trim().toLowerCase()))
  const count=Math.floor((H-(focus?216:0)-top-65)/41)
  limit=Math.max(0,matches.length-count);offset=Math.min(offset,limit)
  matches.slice(offset,offset+count).forEach((i,j)=>{
   const y=top+85+j*41,inList=list.includes(i)
   txt(quotes[i][0],14,y,16,'white',600,'left')
   txt(quotes[i][3],88,y,14,'#ccc',400,'left',175)
   if(canReorder&&inList)txt('≡',249,y,20,'#888')
   txt(inList?'−':'+',289,y,25,inList?red:green)
   box(12,y+20,308,.5,'#555')
   target(0,y-20,320,40,()=>{
    if(inList&&list.length===1)return
    list=inList?list.filter(id=>id!==i):[...list,i]
    if(!list.includes(stock))stock=list[0]
    save()
   })
  })
  if(!matches.length)txt('No results',160,top+98,17,'#999')
 }
 function draw(input,focus){
  box(0,20,320,H-20,'#000')
  if(managing)return editor(input,focus)
  const top=modern?113:20,row=modern?67:classic?40:47
  const count=modern?Math.floor((H-top)/row):Math.floor((H-245)/row)
  limit=Math.max(0,list.length-count);offset=Math.min(offset,limit)
  if(!detail){
   if(modern){
    txt('Stocks',14,54,30,'white',700,'left')
    txt(new Date().toLocaleDateString('en-US',{month:'long',day:'numeric'}),14,84,24,'#919198',700,'left')
    if(liquid)glass(246,39,62,32,16,'#fff2')
    txt('Edit',277,55,16,'#53aaff');target(233,30,87,54,manage)
    txt('Demo data',304,92,12,'#999',400,'right')
   }
   list.slice(offset,offset+count).forEach((i,j)=>{
    const y=top+j*row,q=quotes[i],mid=y+row/2
    if(i===stock&&!modern)box(0,y,320,row,classic?grad(y,row,'#6b94cb','#1b49a2'):'#333337')
    box(0,y+row-1,320,1,'#ffffff33')
    txt(q[0],12,modern?mid-10:mid,modern?19:18,'white',600,'left')
    if(modern){
     txt(q[3],12,mid+12,12,'#aaa',500,'left',113)
     graph(i,132,mid-16,88,32,true)
    }
    txt(q[1],modern?309:220,modern?mid-13:mid,17,'white',500,'right')
    target(0,y,320,row,()=>{const start=offset;select(i);offset=start})
    badge(i,modern?mid+13:mid)
   })
   if(modern)return
  }
  const q=quotes[stock],y=modern?150:top+row*count
  if(modern){
   txt('‹ Stocks',42,48,16,'#54aeff');target(0,21,96,51,()=>detail=false)
   txt('Demo data',305,48,12,'#999',500,'right')
   txt(q[0],13,87,27,'white',700,'left');txt(q[3],305,87,15,'#aaa',400,'right',173)
   txt(q[1],13,124,29,'white',600,'left');badge(stock,124)
  }else{
   if(classic)box(0,y,320,H-y,grad(y,H-y,'#4d628b','#1b2c57','#08163d'))
   txt(q[3],160,y+15,14)
  }
  panelTop=y
  if(!modern){
   box(0,H-28,320,28,classic?grad(H-28,28,'#354876','#101932'):'#151515')
   txt('Stocks • Demo',160,H-14,12,'#ccd0de')
   txt('ⓘ',297,H-14,19);target(265,H-34,55,34,manage)
   if(year>=2009){
    for(let j=0;j<3;j++){
     dot(25+j*14,H-14,3,j===page?'white':'#ffffff50')
     target(18+j*14,H-27,14,27,()=>page=j)
    }
    if(page!==1){
     const values=series(stock,0)
     if(page===0){
      const stats=[['Open',values[0].toFixed(2)],['High',Math.max(...values).toFixed(2)],['Low',Math.min(...values).toFixed(2)],['Mkt Cap',q[4]],['Change',q[2]],['Change %',percent(stock)]]
      stats.forEach(([name,v],i)=>{
       const x=i%2*160,b=y+61+42*Math.floor(i/2)
       txt(name,x+9,b,13,'#ccd5ed',500,'left');txt(v,x+151,b,15,'white',600,'right')
       box(x+8,b+20,145,1,'#fff3')
      })
     }else{
      txt('Market news  •  Simulation',160,y+48,14,'#ccc')
      txt(q[0]+(change(stock)>0?' gains ':' falls ')+percent(stock).replace(/^[+-]/,''),13,y+87,19,'white',600,'left')
      txt('Shares opened at $'+values[0].toFixed(2)+' and traded',13,y+119,15,'white',400,'left')
      txt('between $'+Math.min(...values).toFixed(2)+' and $'+Math.max(...values).toFixed(2)+'.',13,y+141,15,'white',400,'left')
     }
     return
    }
   }
  }
  const ty=y+(modern?18:43)
  ranges.forEach((r,j)=>{
   const w=312/ranges.length,x=4+j*w
   if(range===j)box(x,ty-12,w,24,classic?'#101c44':'#39393e',6)
   txt(r,x+w/2,ty,13,j===range?'white':'#c3c9d5')
   target(x,ty-15,w,30,()=>{range=j;cursor=null})
  })
  const end=modern?H-188:H-60
  graph(stock,8,ty+31,259,end-ty-31)
  const labels=[['9:30','12:30','4:00'],['Mon','Wed','Fri']][range]||['Start','', 'Today']
  labels.forEach((s,j)=>txt(s,24+112*j,end+(classic?24:13),10,'#aaa'))
  if(modern){
   const values=series(stock,range)
   ;[['Open',values[0]],['High',Math.max(...values)],['Low',Math.min(...values)],['Mkt Cap',q[4]]].forEach(([s,v],j)=>{
    const y=end+49+j*33
    box(12,y-16,296,.6,'#444');txt(s,13,y,15,'#aaa',400,'left')
    txt(typeof v==='number'?v.toFixed(2):v,306,y,16,'white',500,'right')
   })
  }
 }
 function manage(){managing=true;offset=0;edit();blur()}
 function swipe(a,b,done){
  if(managing&&canReorder&&a.x>=226&&a.x<270&&a.y>=editTop&&b.y!==undefined){
   if(done){
    const from=offset+Math.floor((a.y-editTop)/41)
    const to=Math.max(0,Math.min(list.length-1,offset+Math.floor((b.y-editTop)/41)))
    if(from<list.length){list.splice(to,0,list.splice(from,1)[0]);save()}
   }
   return
  }
  if(!managing&&!modern&&year>=2009&&a.y>=panelTop&&(page!==1||a.y<chartTop||a.y>chartEnd)){
   if(done&&Math.abs(a.x-b.x)>35)page=Math.min(2,Math.max(0,page+Math.sign(a.x-b.x)))
   return
  }
  if(!managing&&(detail||!modern)&&a.y>=chartTop&&a.y<=chartEnd){
   cursor=done?null:index(b.x??a.x);return
  }
  if(!done)return
  if(!managing&&detail&&b.x-a.x>40){detail=false;return}
  if(Math.abs(a.y-b.y)>16)offset=Math.max(0,Math.min(limit,offset+(Math.round((a.y-b.y)/45)||Math.sign(a.y-b.y))))
 }
 return {draw,select,swipe,get list(){return list},reset(){detail=managing=false;offset=0;cursor=null}}
}

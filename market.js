import snapshot from './quotes.json'

// Keep numeric IDs stable for saved watchlists. Slot 2 previously held YHOO.
const catalog=[
 ['AAPL','Apple Inc.'],['GOOG','Google'],['TSLA','Tesla'],['MSFT','Microsoft'],
 ['AMZN','Amazon.com'],['INTC','Intel'],['DIS','Walt Disney'],['NVDA','NVIDIA'],
 ['ADBE','Adobe'],['SBUX','Starbucks']
]
const url='https://raw.githubusercontent.com/pavelsea22/iphone-simulator/market-data/quotes.json'
const storageKey='stockQuotes-v1'
const positive=v=>Number.isFinite(v)&&v>0
function valid(q){
 return q&&q.time<8640000000000&&[q.time,q.price,q.previous,q.open,q.low,q.high].every(positive)&&
  [q.daily,q.intra].every(points=>Array.isArray(points)&&points.length&&points.length<2000&&
   points.every(p=>Array.isArray(p)&&positive(p[0])&&p[0]<=q.time&&positive(p[1]))&&points.at(-1)[1]===q.price)
}
export const quotes=[]
const market={}
function merge(data){
 let changed=false
 catalog.forEach(([symbol,name],i)=>{
  const q=data?.[symbol]
  if(!valid(q)||market[symbol]?.time>=q.time)return
  market[symbol]=q
  const diff=Math.round((q.price-q.previous)*100)
  quotes[i]=[symbol,q.price.toFixed(2),(diff<0?'−':'+')+(Math.abs(diff)/100).toFixed(2),name,q.previous.toFixed(2)]
  changed=true
 })
 return changed
}
merge(snapshot)
try{merge(JSON.parse(localStorage[storageKey]))}catch{}
let next=0,pending=false
export function refreshMarket(repaint){
 if(pending||Date.now()<next)return
 pending=true
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),12000)
 fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  .then(r=>{if(!r.ok)throw Error('No quotes');return r.json()})
  .then(data=>{
   if(merge(data)){
    repaint()
    try{localStorage[storageKey]=JSON.stringify(market)}catch{}
   }
  }).catch(()=>{}).finally(()=>{
   clearTimeout(timeout);pending=false;next=Date.now()+300000
  })
}
export function quote(i){return market[catalog[i][0]]}
const zone={timeZone:'America/New_York'}
const date=new Intl.DateTimeFormat('en-US',{...zone,month:'numeric',day:'numeric',year:'2-digit'})
const time=new Intl.DateTimeFormat('en-US',{...zone,hour:'numeric',minute:'2-digit',hour12:false})
export function stamp(i,short=false){
 const d=quote(i).time*1000
 return date.format(d)+(short?'':' '+time.format(d)+' ET')
}
export function history(i,r){
 const q=quote(i)
 let points=q.intra
 if(r){
  const start=new Date(q.time*1000)
  if(r===1)start.setUTCDate(start.getUTCDate()-7)
  else start.setUTCMonth(start.getUTCMonth()-[0,0,1,3,6,12,24,60][r])
  points=q.daily.filter(p=>p[0]>=start.getTime()/1000-3600)
 }
 if(points.length<2)points=q.daily.slice(-2)
 return points
}
const month=new Intl.DateTimeFormat('en-US',{...zone,month:'short',year:'2-digit'})
const day=new Intl.DateTimeFormat('en-US',{...zone,month:'numeric',day:'numeric'})
export function axis(points,r){
 const formatter=r>=4?month:r?day:time
 return [0,Math.floor(points.length/2),points.length-1].map(i=>formatter.format(points[i][0]*1000))
}

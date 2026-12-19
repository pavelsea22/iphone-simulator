// Fixed city centers keep the simulator independent of device location permissions.
export const cities=['Seattle','San Francisco','New York']
const coordinates=[[47.6062,-122.3321],[37.7749,-122.4194],[40.7128,-74.006]]
const cache=new Map()
function conditions(code,day=true){
 if(code===0)return day?['☀️','Sunny']:['🌙','Clear']
 if(code===1)return day?['🌤️','Mostly Sunny']:['🌙','Mostly Clear']
 if(code===2)return [day?'⛅':'☁️','Partly Cloudy']
 if(code===3)return ['☁️','Cloudy']
 if(code===45||code===48)return ['🌫️','Fog']
 if([56,57,66,67].includes(code))return ['🌧️','Freezing Rain']
 if(code>=51&&code<=55)return ['🌦️','Drizzle']
 if(code>=61&&code<=65)return ['🌧️','Rain']
 if(code>=71&&code<=77||code===85||code===86)return ['🌨️','Snow']
 if(code>=80&&code<=82)return ['🌧️','Showers']
 if(code>=95)return ['⛈️','Thunderstorms']
 return ['','Unknown']
}
function degrees(value){
 if(!Number.isFinite(value))throw Error('Missing temperature')
 return Math.round(value)+'°'
}
export function forecast({current,daily}){
 const [symbol,label]=conditions(current.weather_code,current.is_day===1)
 const days=daily.time.map((date,i)=>({
  day:i?new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'long'}):'Today',
  symbol:conditions(daily.weather_code[i])[0],
  high:degrees(daily.temperature_2m_max[i]),low:degrees(daily.temperature_2m_min[i])
 }))
 if(days.length!==5||!symbol||days.some(d=>!d.symbol))throw Error('Incomplete forecast')
 return {symbol,label,temp:degrees(current.temperature_2m),days,time:current.time.slice(11,16)}
}
export function weather(index,redraw,retry=false){
 const cached=cache.get(index)
 if(cached?.pending||!retry&&cached?.until>Date.now())return cached
 const [latitude,longitude]=coordinates[index]
 const entry={label:'Updating…',temp:'—',symbol:'',days:[]}
 cache.set(index,entry)
 const params=new URLSearchParams({latitude,longitude,current:'temperature_2m,weather_code,is_day',
  daily:'weather_code,temperature_2m_max,temperature_2m_min',forecast_days:5,timezone:'auto',temperature_unit:'fahrenheit'})
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),10000)
 entry.pending=(async()=>{
  try{
   const response=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:controller.signal})
   if(!response.ok)throw Error('Weather unavailable')
   Object.assign(entry,forecast(await response.json()),{until:Date.now()+900000})
  }catch{
   entry.label='Unavailable'
   entry.until=Date.now()+60000
  }finally{
   clearTimeout(timer)
   redraw()
  }
 })().then(()=>{entry.pending=null})
 return entry
}

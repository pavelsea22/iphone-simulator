// Parse common spoken dates in the simulator's local time zone.
export function parseReminder(request,now=Date.now()){
 let title=request.trim().replace(/^remind me\s+(?:to\s+)?/i,'')
 const relative=title.match(/\bin (\d+|a|an|one) (seconds?|minutes?|hours?|days?)\b/i)
 let due=0
 if(relative){
  const unit={second:1000,minute:60000,hour:3600000,day:86400000}[relative[2].toLowerCase().replace(/s$/,'')]
  due=now+(Number(relative[1])||1)*unit
  title=title.replace(relative[0],'')
 }else{
  const day=title.match(/\b(tomorrow|today|tonight)\b/i)
  const at=title.match(/\bat (\d{1,2})(?::([0-5]\d))?\s*([ap]\.?m\.?)?(?=\s|[.,!?]|$)/i)
  if(day||at){
   const d=new Date(now)
   const tomorrow=/tomorrow/i.test(day?.[0])
   if(tomorrow)d.setDate(d.getDate()+1)
   let h=at?Number(at[1]):/tonight/i.test(day?.[0])?19:9
   if(h>23||at?.[3]&&(h>12||!h))return {title:'',due:0}
   if(at?.[3])h=h%12+(/p/i.test(at[3])?12:0)
   d.setHours(h,Number(at?.[2]||0),0,0)
   if(!day&&d.getTime()<=now)d.setDate(d.getDate()+1)
   due=d.getTime()
   if(day)title=title.replace(day[0],'')
   if(at)title=title.replace(at[0],'')
  }
 }
 title=title.trim().replace(/^to\s+/i,'').replace(/[.,!]+$/,'').replace(/\s+/g,' ')
 return {title,due}
}

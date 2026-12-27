// Model-specific sources. Shared launch stories cover both sizes in a family.
const sources={
 'iPhone':[
  112445,
  "The original iPhone",
  "2007/01/09Apple-Reinvents-the-Phone-with-iPhone.html",
  "https://www.wired.com/2007/06/apple-iphone/"
 ],
 'iPhone 3G':[
  112496,
  "3G, GPS and the App Store",
  "2008/06/09Apple-Introduces-the-New-iPhone-3G/",
  "https://www.wired.com/2008/10/iphone-3g/"
 ],
 'iPhone 3GS':[
  112307,
  "Faster apps and video recording",
  "2009/06/08Apple-Announces-the-New-iPhone-3GS-The-Fastest-Most-Powerful-iPhone-Yet/",
  "https://www.wired.com/2009/06/iphone-3gs/"
 ],
 'iPhone 4':[
  112562,
  "Retina display and FaceTime",
  "2010/06/07Apple-Presents-iPhone-4/",
  "https://www.wired.com/2010/06/pr-iphone-4/"
 ],
 'iPhone 4S':[
  112004,
  "Siri and the A5 chip",
  "2011/10/04Apple-Launches-iPhone-4S-iOS-5-iCloud/",
  "https://www.wired.com/2011/10/iphone4s/"
 ],
 'iPhone 5':[
  112016,
  "A taller display and LTE",
  "2012/09/12Apple-Introduces-iPhone-5/",
  "https://www.wired.com/2012/09/apple-iphone-5/"
 ],
 'iPhone 5c':[
  111917,
  "Five colors and a new case",
  "2013/09/10Apple-Introduces-iPhone-5c-The-Most-Colorful-iPhone-Yet/",
  "https://www.wired.com/2013/09/iphone5c/"
 ],
 'iPhone 6':[
  111954,
  "Larger displays and Apple Pay",
  "2014/09/09Apple-Announces-iPhone-6-iPhone-6-Plus-The-Biggest-Advancements-in-iPhone-History/",
  "https://www.wired.com/2014/09/iphone-6-review/"
 ],
 'iPhone 7':[
  111943,
  "Water resistance and stereo sound",
  "2016/09/apple-introduces-iphone-7-iphone-7-plus.html",
  "https://www.wired.com/2016/09/review-apple-iphone-7-7-plus/"
 ],
 'iPhone 8':[
  111976,
  "Wireless charging and the A11",
  "2017/09/iphone-8-and-iphone-8-plus-a-new-generation-of-iphone/",
  "https://www.wired.com/2017/09/review-apple-iphone-8-and-8-plus/"
 ],
 'iPhone X':[
  111864,
  "Face ID and an all-screen design",
  "2017/09/the-future-is-here-iphone-x/",
  "https://www.wired.com/2017/11/review-iphone-x/"
 ],
 'iPhone 11':[
  111865,
  "Dual cameras and Night mode",
  "2019/09/apple-introduces-dual-camera-iphone-11/",
  "https://www.tomsguide.com/reviews/iphone-11",
  "https://www.techradar.com/reviews/iphone-11-review"
 ],
 'iPhone 11 Pro':[
  111879,
  "The triple-camera system",
  "2019/09/iphone-11-pro-and-iphone-11-pro-max-the-most-powerful-and-advanced-smartphones/",
  "https://www.tomsguide.com/reviews/iphone-11-pro",
  "https://www.techradar.com/reviews/iphone-11-pro-review"
 ],
 'iPhone 11 Pro Max':[
  111878,
  "The triple-camera system",
  "2019/09/iphone-11-pro-and-iphone-11-pro-max-the-most-powerful-and-advanced-smartphones/",
  "https://www.tomsguide.com/reviews/iphone-11-pro-max",
  "https://www.techradar.com/reviews/iphone-11-pro-max-review"
 ],
 'iPhone SE (2nd gen)':[
  111882,
  "The return of Touch ID",
  "2020/04/iphone-se-a-powerful-new-smartphone-in-a-popular-design/",
  "https://www.tomsguide.com/reviews/apple-iphone-se-2020-review",
  "https://www.techradar.com/reviews/iphone-se"
 ],
 'iPhone 12 mini':[
  111877,
  "5G in a smaller phone",
  "2020/10/apple-announces-iphone-12-and-iphone-12-mini-a-new-era-for-iphone-with-5g/",
  "https://www.techradar.com/reviews/iphone-12-mini-review",
  "https://www.tomsguide.com/reviews/iphone-12-mini"
 ],
 'iPhone 12':[
  111876,
  "5G and MagSafe",
  "2020/10/apple-announces-iphone-12-and-iphone-12-mini-a-new-era-for-iphone-with-5g/",
  "https://www.tomsguide.com/reviews/iphone-12",
  "https://www.macworld.com/article/234703/iphone-12-review.html"
 ],
 'iPhone 12 Pro':[
  111875,
  "LiDAR and Dolby Vision",
  "2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/",
  "https://www.tomsguide.com/reviews/iphone-12-pro",
  "https://www.techradar.com/reviews/iphone-12-pro-review"
 ],
 'iPhone 12 Pro Max':[
  111874,
  "LiDAR and Dolby Vision",
  "2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/",
  "https://www.tomsguide.com/reviews/iphone-12-pro-max",
  "https://www.techradar.com/reviews/iphone-12-pro-max-review"
 ],
 'iPhone 13 mini':[
  111873,
  "Cinematic mode on the mini",
  "2021/09/apple-introduces-iphone-13-and-iphone-13-mini/",
  "https://www.tomsguide.com/reviews/iphone-13-mini",
  "https://www.techradar.com/reviews/iphone-13-mini-review"
 ],
 'iPhone 13':[
  111872,
  "Cinematic mode and battery life",
  "2021/09/apple-introduces-iphone-13-and-iphone-13-mini/",
  "https://www.tomsguide.com/reviews/iphone-13",
  "https://www.techradar.com/reviews/iphone-13"
 ],
 'iPhone 13 Pro':[
  111871,
  "ProMotion and macro photography",
  "2021/09/apple-unveils-iphone-13-pro-and-iphone-13-pro-max-more-pro-than-ever-before/",
  "https://www.tomsguide.com/reviews/iphone-13-pro",
  "https://www.techradar.com/reviews/iphone-13-pro-review"
 ],
 'iPhone 13 Pro Max':[
  111870,
  "ProMotion and macro photography",
  "2021/09/apple-unveils-iphone-13-pro-and-iphone-13-pro-max-more-pro-than-ever-before/",
  "https://www.tomsguide.com/reviews/iphone-13-pro-max",
  "https://www.techradar.com/reviews/iphone-13-pro-max-review"
 ],
 'iPhone SE (3rd gen)':[
  111866,
  "5G and the A15 chip",
  "2022/03/apple-announces-the-new-iphone-se-a-powerful-smartphone-in-an-iconic-design/",
  "https://www.tomsguide.com/reviews/iphone-se-2022",
  "https://www.techradar.com/reviews/apple-iphone-se-2022"
 ],
 'iPhone 14':[
  111850,
  "Crash Detection and satellite SOS",
  "2022/09/apple-introduces-iphone-14-and-iphone-14-plus/",
  "https://www.tomsguide.com/reviews/iphone-14",
  "https://www.techradar.com/reviews/iphone-14-review"
 ],
 'iPhone 14 Pro':[
  111849,
  "Introducing Dynamic Island",
  "2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/",
  "https://www.tomsguide.com/reviews/iphone-14-pro",
  "https://www.techradar.com/reviews/iphone-14-pro-review"
 ],
 'iPhone 14 Pro Max':[
  111846,
  "Introducing Dynamic Island",
  "2022/09/apple-debuts-iphone-14-pro-and-iphone-14-pro-max/",
  "https://www.tomsguide.com/reviews/iphone-14-pro-max",
  "https://www.techradar.com/reviews/iphone-14-pro-max-review"
 ],
 'iPhone 15':[
  111831,
  "USB-C and Dynamic Island",
  "2023/09/apple-debuts-iphone-15-and-iphone-15-plus/",
  "https://www.tomsguide.com/reviews/apple-iphone-15",
  "https://www.techradar.com/phones/iphone/iphone-15-review"
 ],
 'iPhone 15 Pro':[
  111829,
  "Titanium and the Action button",
  "2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/",
  "https://www.tomsguide.com/reviews/iphone-15-pro",
  "https://www.techradar.com/phones/iphone/iphone-15-pro-review"
 ],
 'iPhone 15 Pro Max':[
  111828,
  "Titanium and 5× zoom",
  "2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/",
  "https://www.tomsguide.com/reviews/iphone-15-pro-max",
  "https://www.techradar.com/phones/iphone/iphone-15-pro-max-review"
 ],
 'iPhone 16':[
  121029,
  "Introducing Camera Control",
  "2024/09/apple-introduces-iphone-16-and-iphone-16-plus/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-16-review",
  "https://www.techradar.com/phones/iphone/iphone-16-review"
 ],
 'iPhone 16 Pro':[
  121031,
  "Camera Control and 4K video",
  "2024/09/apple-debuts-iphone-16-pro-and-iphone-16-pro-max/",
  "https://www.techradar.com/phones/iphone/iphone-16-pro-review"
 ],
 'iPhone 16 Pro Max':[
  121032,
  "Camera Control and 4K video",
  "2024/09/apple-debuts-iphone-16-pro-and-iphone-16-pro-max/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-16-pro-max-review",
  "https://www.techradar.com/phones/iphone/iphone-16-pro-max-review"
 ],
 'iPhone 16e':[
  122208,
  "The A18 chip and Apple C1",
  "2025/02/apple-debuts-iphone-16e-a-powerful-new-member-of-the-iphone-16-family/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-16e-review",
  "https://www.techradar.com/phones/iphone/iphone-16e-review"
 ],
 'iPhone 17':[
  125089,
  "ProMotion and Center Stage",
  "2025/09/apple-debuts-iphone-17/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-17-review",
  "https://www.techradar.com/phones/iphone/apple-iphone-17-review"
 ],
 'iPhone 17 Pro':[
  125090,
  "A new aluminum design",
  "2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-17-pro-review",
  "https://www.techradar.com/phones/iphone/apple-iphone-17-pro-review"
 ],
 'iPhone 17 Pro Max':[
  125091,
  "A new aluminum design",
  "2025/09/apple-unveils-iphone-17-pro-and-iphone-17-pro-max/",
  "https://www.tomsguide.com/phones/iphones/iphone-17-pro-max-review",
  "https://www.techradar.com/phones/iphone/apple-iphone-17-pro-max-review"
 ],
 'iPhone 17e':[
  126470,
  "The 17e at launch",
  "2026/03/apple-introduces-iphone-17e/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-17e-review",
  "https://www.techradar.com/phones/iphone/i-tested-the-iphone-17e-and-its-an-even-better-budget-iphone-thanks-to-more-storage-faster-performance-and-a-smarter-camera"
 ],
 'iPhone 18 Pro':[
  148590,
  "The new Pro camera system",
  "2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/",
  "https://www.tomsguide.com/phones/iphones/iphone-18-pro-and-pro-max-review",
  "https://www.techradar.com/phones/iphone/iphone-18-pro-and-iphone-18-pro-max-review"
 ],
 'iPhone 18 Pro Max':[
  148591,
  "The new Pro camera system",
  "2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/",
  "https://www.tomsguide.com/phones/iphones/iphone-18-pro-and-pro-max-review",
  "https://www.techradar.com/phones/iphone/iphone-18-pro-and-iphone-18-pro-max-review"
 ],
 'iPhone Duo':[
  148588,
  "Apple’s first foldable iPhone",
  "2026/09/apple-unveils-iphone-duo/",
  "https://www.tomsguide.com/phones/iphones/apple-iphone-duo-review"
 ],
}

const products={'iPhone 17':'17','iPhone 17e':'17e','iPhone 18 Pro':'18-pro','iPhone 18 Pro Max':'18-pro','iPhone Duo':'duo'}
const publications={'www.tomsguide.com':'Tom’s Guide','www.techradar.com':'TechRadar','www.wired.com':'WIRED','www.macworld.com':'Macworld'}

export function readingList(model){
 if(model==='iPhone 18')return [
  ['MacRumors','Expected features and release date','https://www.macrumors.com/roundup/iphone-18/'],
  ['MacRumors','Reports on the A20 chip','https://www.macrumors.com/2026/11/13/iphone-18-and-18e-coming-in-spring-2027/']
 ]
 const [spec,feature,story,...reviews]=sources[model]
 const items=[]
 if(products[model])items.push(['Apple','Product overview','https://www.apple.com/iphone-'+products[model]+'/'])
 items.push(['Apple Newsroom',feature,'https://www.apple.com/newsroom/'+story])
 reviews.forEach((url,i)=>{
  const publisher=publications[new URL(url).hostname]
  items.push([publisher,i?'A second opinion':model+' review',url])
 })
 items.push(['Apple Support','Technical specifications','https://support.apple.com/en-us/'+spec])
 return items
}


export function mountReading(root,model){
 const button=root.querySelector('button'),list=root.querySelector('#articles')
 const compact=matchMedia('(max-width: 960px), (max-height: 580px), (max-aspect-ratio: 6/5)')
 const key='simulator:reading:'
 function show(open,save=false){
  list.hidden=!open
  button.setAttribute('aria-expanded',String(open))
  button.title=(open?'Hide':'Show')+' further reading'
  if(save)try{localStorage.setItem(key+compact.matches,String(open))}catch{}
 }
 function restore(){
  let saved
  try{saved=localStorage.getItem(key+compact.matches)}catch{}
  show(saved==null?!compact.matches:saved==='true')
 }
 for(const [publication,title,url] of readingList(model)){
  const link=document.createElement('a'),source=document.createElement('small')
  link.href=url;link.target='_blank';link.rel='noopener noreferrer'
  source.textContent=publication
  link.append(source,title)
  list.append(link)
 }
 button.onclick=()=>show(list.hidden,true)
 document.addEventListener('pointerdown',e=>{
  if(compact.matches&&!list.hidden&&!root.contains(e.target))show(false,true)
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden&&(compact.matches||root.contains(e.target))){
   e.preventDefault();show(false,true);button.focus()
  }
 })
 compact.addEventListener('change',restore)
 restore()
}

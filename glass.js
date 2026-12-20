import {pixelScale,radius,c,box,grad,surface,txt} from './display'
import {duo,version,topInset,fullHeight} from './models'

export const liquid=parseFloat(version.slice(4))>=26
let lightX=0,lightY=0,backdrop,soft
export function lightChanged(q){
 if(!liquid||!q)return false
 const x=Math.round((q.x*q.z-q.w*q.y)*48)/24
 const y=Math.round((q.y*q.z+q.w*q.x)*48)/24
 if(x===lightX&&y===lightY)return false
 lightX=x;lightY=y;return true
}

// Keep samples square on each Duo display. Successive small reductions
// and expansions soften edges without relying on canvas filter support.
const levels=[]
let backdropOffset=0
function blurPane(){
 const width=320/pixelScale
 let source=c.canvas
 function resample(ctx){
  ctx.drawImage(source,0,0,ctx.canvas.width,ctx.canvas.height)
  source=ctx.canvas
 }
 for(let i=0;i<=5;i++){
  const w=Math.round(width/2**i)
  if(levels[i]?.canvas.width!==w)levels[i]=surface(w,Math.round(fullHeight/2**i))
  resample(levels[i])
 }
 for(let i=4;i>=1;i--)resample(levels[i])
 resample(backdrop)
}

export function captureGlass(blur=false){
 if(!liquid)return
 backdrop??=surface(160,Math.ceil(fullHeight/2))
 backdropOffset=0
 if(duo&&blur)return blurPane()
 const h=backdrop.canvas.height
 backdrop.drawImage(c.canvas,0,0,160,h)
 if(blur){
  soft??=surface(32,Math.ceil(fullHeight/10))
  soft.drawImage(backdrop.canvas,0,0,32,soft.canvas.height)
  backdrop.drawImage(soft.canvas,0,0,160,h)
 }
}
export function shadeGlass(offset=0){
 captureGlass(true)
 // The sheet moves over a stationary image, including inside refracting cards.
 backdropOffset=offset
 c.drawImage(backdrop.canvas,0,-topInset-offset,320,fullHeight)
 box(0,-topInset,320,fullHeight,'#080e208c')
}

function outline(x,y,w,h,r,inset){
 c.beginPath()
 c.roundRect(x+inset,y+inset,w-2*inset,h-2*inset,radius(Math.max(0,r-inset)))
}
export function rim(x,y,w,h,r){
 c.save()
 outline(x,y,w,h,r,.5);c.clip()
 const dx=w*(.32+.55*lightX),dy=h*(.44+.38*lightY)
 const a=x+w/2,b=y+h/2
 const shine=c.createLinearGradient(a-dx,b-dy,a+dx,b+dy)
 ;['#ffffff41','#ffffff08','#ffffff00','#00123812','#ffffff22'].forEach((v,i)=>shine.addColorStop(i/4,v))
 c.fillStyle=shine;c.fill()
 const edge=c.createLinearGradient(a-dx,b-dy,a+dx,b+dy)
 ;['#fffffffa','#ffffff42','#ffffff0a','#ffffff5a','#ffffffcf'].forEach((v,i)=>edge.addColorStop(i/4,v))
 c.lineWidth=1.2;c.strokeStyle=edge;c.stroke()
 outline(x,y,w,h,r,1.35);c.lineWidth=.65;c.strokeStyle='#101c3426';c.stroke()
 c.restore()
}

export function glass(x,y,w,h,r,tint='#ffffff42',refract=false){
 r=Math.min(r,w/2,h/2)
 c.save()
 c.shadowColor='#07102544';c.shadowBlur=11;c.shadowOffsetY=4
 box(x,y,w,h,'#17213424',r)
 c.restore()
 if(refract&&backdrop){
  // Change magnification more quickly around the curved perimeter.
  c.save()
  for(const d of [0,1,2,3.5,5.5]){
   const bend=(1-d/6)**2
   const sx=1.025+bend*11/w,sy=1.025+bend*11/h
   outline(x,y,w,h,r,d);c.clip()
   c.drawImage(backdrop.canvas,(x+w/2)*(1-sx)+lightX*(2+4*bend),
    (y+h/2)*(1-sy)-(topInset+backdropOffset)*sy+lightY*(2+4*bend),320*sx,fullHeight*sy)
  }
  c.restore()
 }
 box(x,y,w,h,tint,r)
 rim(x,y,w,h,r)
}

export function glassTime(label){
 c.save()
 c.translate(160,137);c.scale(1,1.26)
 c.shadowColor='#07162b60';c.shadowBlur=12;c.shadowOffsetY=4
 txt(label,0,0,96,grad(-40,81,'#ffffffee','#ffffff92','#ffffffda'),600,'center',287)
 c.shadowBlur=c.shadowOffsetY=0
 c.strokeStyle=grad(-40,81,'white','#ffffff38','#ffffffd6');c.lineWidth=1
 c.strokeText(label,0,0,287)
 c.restore()
}

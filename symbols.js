import {c,box,line,path,dot,txt,proportional} from './display'

// Monochrome system controls, independent of the host's emoji font.
export function symbol(name,x,y,ink='white',size=22){
 proportional(x,()=>{
  c.save();c.translate(x,y);c.scale(size/24,size/24)
  c.lineCap=c.lineJoin='round'
  const stroke=(p,w=2)=>line(p,ink,w)
  function ring(x,y,r,w=2){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.strokeStyle=ink;c.lineWidth=w;c.stroke()
  }
  switch(name){
   case 'camera':
    path('M-9 -7H-5L-3 -10H3L5 -7H9Q12 -7 12 -4V6Q12 9 9 9H-9Q-12 9 -12 6V-4Q-12 -7 -9 -7M-5 1A5 5 0 1 0 5 1A5 5 0 1 0 -5 1',ink)
    dot(0,1,3.6,ink);break
   case 'torch':
    box(-6,-11,12,3,ink,1);path('M-6 -7H6L4 -3V9Q4 11 2 11H-2Q-4 11 -4 9V-3Z',ink)
    box(-1.7,-2,3.4,7,'#39404e',2);dot(0,2,1.1,ink);break
   case 'world':
    ring(0,0,10,1.6);stroke('M-10 0H10M-8 -6H8M-8 6H8M0 -10C-6 -6 -6 6 0 10C6 6 6 -6 0 -10',1.3);break
   case 'countdown':
    stroke('M0 -10A10 10 0 1 1 -8 -6M0 -10V-6M0 0L-5 -5',2.2);dot(0,0,1.8,ink);break
   case 'alarm':ring(0,1,9);stroke('M0 -4V1L4 3M-10 -7L-7 -10M7 -10L10 -7M-6 8L-8 10M6 8L8 10');break
   case 'timer':ring(0,1,9);stroke('M0 -1V-5M-2 -11H2M7 -6L9 -8');dot(0,1,1.6,ink);break
   case 'calculator':
    box(-9,-11,18,22,ink,4);box(-6,-8,12,5,'#454858',1)
    for(let i=0;i<9;i++)dot(-4.5+i%3*4.5,Math.floor(i/3)*4,1.35,'#454858')
    break
   case 'wifi':stroke('M-11 -4Q0 -14 11 -4M-7 0Q0 -6 7 0M-3 4Q0 1 3 4',3);dot(0,8,1.6,ink);break
   case 'bluetooth':stroke('M-6 -6L6 6L0 11V-11L6 -6L-6 6');break
   case 'cell':for(let j=0;j<4;j++)box(-10+j*5,3-j*4,3.6,6+j*4,ink,1);break
   case 'lock':stroke('M-4 -2V-5A4 4 0 0 1 4 -5V-2',2.5);box(-7,-2,14,12,ink,3);break
   case 'search':ring(-2,-2,7,2.5);stroke('M3 3L9 9',2.8);break
   case 'moon':path('M3 -10A10.5 10.5 0 1 0 10 4A10 10 0 0 1 3 -10',ink);break
   case 'speaker':path('M-10 -4H-6L0 -9V9L-6 4H-10Z',ink);stroke('M4 -4Q8 0 4 4M7 -8Q15 0 7 8');break
   default:txt(name,0,1,22,ink,500)
  }
  c.restore()
 })
}

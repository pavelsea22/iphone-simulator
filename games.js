import {box,dot,grad,txt} from './display'
import {screenHeight as H} from './models'

const titles=['Star Tap','Pairs','Three in a Row','Lights']
const help=['','Find all six matching pairs.','You are X. Line up three to win.','Tap a light to flip it and its neighbors.']
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
const marks=['★','♥','◆','♣','☀','♫']
const colors=['#ce7500','#eb3b52','#297dd3','#188866','#ed9a21','#864dcc']

export function createGames({target,tone,records,save}){
 let game=0,board,turns,finished,revealed,matched
 function reset(i=0){
  game=i;turns=0;finished='';revealed=[];matched=[]
  if(i===1){
   board=Array.from({length:12},(_,j)=>j%6)
   for(let k=11;k>0;k--){
    const j=Math.floor(Math.random()*(k+1))
    ;[board[j],board[k]]=[board[k],board[j]]
   }
  }else if(i===2)board=Array(9).fill('')
  else if(i===3){
   board=Array(16).fill(false)
   // Generate puzzles by making legal moves from the solved board.
   for(let j=0;j<6;j++)flip(Math.floor(Math.random()*16))
   if(!board.some(Boolean))flip(5)
  }
 }
 function flip(i){
  board.forEach((on,j)=>{
   if(Math.abs(j%4-i%4)+Math.abs((j>>2)-(i>>2))<=1)board[j]=!on
  })
 }
 function win(){
  finished='You win!'
  records[game]=game===2?(records[game]||0)+1:Math.min(turns,records[game]||Infinity)
  save();tone(880,.18)
 }
 function move(i){
  if(finished)return
  if(game===1){
   if(matched.includes(i))return
   if(revealed.length===2)revealed=[]
   if(revealed.includes(i))return
   revealed.push(i)
   if(revealed.length===2){
    turns++
    if(board[revealed[0]]===board[i]){
     matched.push(...revealed);revealed=[]
     if(matched.length===12)return win()
    }
   }
  }else if(game===2){
   if(board[i])return
   board[i]='X';turns++
   const wins=mark=>lines.some(row=>row.every(j=>board[j]===mark))
   if(wins('X'))return win()
   if(!board.includes('')){finished='Draw';return}
   const finish=mark=>{
    const row=lines.find(row=>row.filter(j=>board[j]===mark).length===2&&row.some(j=>!board[j]))
    return row?.find(j=>!board[j])
   }
   const cpu=finish('O')??finish('X')??[4,0,8,2,6,1,3,5,7].find(j=>!board[j])
   board[cpu]='O'
   if(wins('O'))finished='O wins'
  }else{
   turns++;flip(i)
   if(!board.some(Boolean))return win()
  }
  tone(380+i*23,.065)
 }
 function draw(standalone=false){
  if(!game){
   titles.slice(1).forEach((name,i)=>{
    const x=10+101*i
    box(x,270,97,98,'#00162666',12)
    box(x+26,279,45,45,grad(279,45,['#fa8787','#89b6ff','#ffd551'][i],['#bc2851','#2658bb','#dd7205'][i]),10)
    txt(['♥','X O','☀'][i],x+48,302,i===1?18:27)
    txt(name,x+48,346,13,'white',600,'center',91)
    target(x,270,97,98,()=>reset(i+1))
   })
   txt('More Games',160,392,15,'#ffefa9')
   return false
  }
  txt(standalone?'Tic-Tac-Toe':titles[game],160,94,23,'#ffe6a1')
  txt(finished||help[game],160,122,14)
  const cols=game===2?3:4,step=game===2?82:game===1?69:62
  board.forEach((v,i)=>{
   const x=160+(i%cols-(cols-1)/2)*step,y=266+(Math.floor(i/cols)-(board.length/cols-1)/2)*step
   const s=step-6,up=matched.includes(i)||revealed.includes(i)
   const fill=game===1?up?'#fffdf2':grad(y-s/2,s,'#5398db','#144c9c'):'#09162f88'
   box(x-s/2,y-s/2+2,s,s,'#0006',9)
   box(x-s/2,y-s/2,s,s,fill,9)
   if(game===1)txt(up?marks[v]:'?',x,y,30,up?colors[v]:'#ffffffbf')
   if(game===2)txt(v,x,y,45,v==='X'?'#ffe172':'#8feaff')
   if(game===3){
    dot(x,y,22,v?'#e8a128':'#102535')
    dot(x,y-1,19,v?grad(y-20,40,'#fffbc8','#ffd02b'):grad(y-20,40,'#35536a','#213349'))
   }
   target(x-step/2,y-step/2,step,step,()=>move(i))
  })
  txt(game===2?'Wins  '+(records[2]||0):'Moves  '+turns+'     Best  '+(records[game]||'—'),160,403,14)
  ;['‹ Games',finished?'Play Again':'Restart'].forEach((label,i)=>{
   if(standalone&&!i){txt('You play X',84,443,15);return}
   box(12+i*152,422,144,42,'#0004',9);txt(label,84+i*152,443,16)
   target(12+i*152,422,144,42,()=>reset(i?game:0))
  })
  return true
 }
 return {reset,draw}
}

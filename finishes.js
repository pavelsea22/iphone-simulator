import {model} from './models'

// US finishes offered over each model's lifetime, including later colors.
// The first entry is the simulator default. Colors approximate studio lighting.
const black={Black:'#19191e'},white={White:'#f1f0ed'},silver={Silver:'#d9d9d7'}
const gray={'Space Gray':'#45454a'},gold={Gold:'#e3c4a2'},red={'(PRODUCT)RED':'#c31127'}
const midnight={Midnight:'#202730'},starlight={Starlight:'#eee8dd'},graphite={Graphite:'#505052'}
const titanium={'Black Titanium':'#393a3d','White Titanium':'#eeeae4','Natural Titanium':'#a49e95'}
const finishes={
 'iPhone':{Aluminum:'#bfc0bf'},
 'iPhone 3G':{...black,...white},
 'iPhone 3GS':{...black,...white},
 'iPhone 4':{...black,...white},
 'iPhone 4S':{...black,...white},
 'iPhone 5':{'Black & Slate':'#525867','White & Silver':'#d3d4d5'},
 'iPhone 5c':{Blue:'#43b9e9',Green:'#a5df42',Pink:'#ff657b',Yellow:'#ffe04b',White:'#f5f5f5'},
 'iPhone 6':{'Space Gray':'#99989a',...silver,...gold},
 'iPhone 7':{...black,'Jet Black':'#060609',...silver,...gold,'Rose Gold':'#dcaba1',...red},
 'iPhone 8':{...gray,...silver,Gold:'#edcbbc',...red},
 'iPhone X':{...gray,...silver},
 'iPhone 11':{...black,...white,Green:'#a7dfc8',Purple:'#c6bfdc',Yellow:'#ffe285',...red},
 'iPhone 11 Pro':{'Midnight Green':'#46534e',...gray,...silver,...gold},
 'iPhone SE (2nd gen)':{...black,...white,...red},
 'iPhone 12':{Blue:'#174365',...black,...white,Green:'#c0e8d8',Purple:'#c0afe2',...red},
 'iPhone 12 Pro':{'Pacific Blue':'#375368',...graphite,...silver,...gold},
 'iPhone 13':{Blue:'#356581',...midnight,...starlight,Pink:'#f5d7d8',Green:'#354638',...red},
 'iPhone 13 Pro':{'Sierra Blue':'#95aec9',...graphite,...silver,...gold,'Alpine Green':'#536653'},
 'iPhone SE (3rd gen)':{...midnight,...starlight,...red},
 'iPhone 14':{Blue:'#98b8d7',...midnight,...starlight,Purple:'#dad2e6',Yellow:'#ffe36c',...red},
 'iPhone 14 Pro':{'Deep Purple':'#534b60','Space Black':'#343436',...silver,...gold},
 'iPhone 15':{Blue:'#b9ced6',Black:'#383b40',Green:'#c4d7c6',Yellow:'#f1e8c2',Pink:'#efc5cd'},
 'iPhone 15 Pro':{'Natural Titanium':'#a49e95',...titanium,'Blue Titanium':'#3c475a'},
 'iPhone 16':{Ultramarine:'#5265db',...black,...white,Teal:'#40968f',Pink:'#ed7fa9'},
 'iPhone 16 Pro':{'Desert Titanium':'#bfa18b',...titanium},
 'iPhone 16e':{...black,...white},
 'iPhone 17':{'Mist Blue':'#a6bcd5',...black,...white,Sage:'#abb69c',Lavender:'#c8bfdf'},
 'iPhone 17 Pro':{'Cosmic Orange':'#e17a37',...silver,'Deep Blue':'#273850'},
 'iPhone 17e':{'Soft Pink':'#f6dcdf',...black,...white},
 'iPhone 18':{Glacier:'#b3cbda',...black,...white},
 'iPhone 18 Pro':{Burgundy:'#653546',...black,...silver,Glacier:'#b3cbda'},
 'iPhone Duo':{'Night Sky':'#343747','Star White':'#eeeae0'}
}
export const palette=finishes[model.replace(/ (mini|Max)$/,'')]
export function colorPicker(root,paint){
 const key='finish:'+model
 const names=Object.keys(palette)
 let selected=names[0]
 try{if(names.includes(localStorage[key]))selected=localStorage[key]}catch{}
 function select(name){
  root.innerHTML=names.map(n=>'<button type="button" title="'+n+'" aria-label="'+n+'" aria-pressed="'+(n===name)+'" style="--swatch:'+palette[n]+'"></button>').join('')+'<span>'+name+'</span>'
  paint(name,palette[name])
 }
 select(selected)
 root.onclick=e=>{
  const name=e.target.title
  if(!names.includes(name))return
  select(name)
  root.querySelector('[aria-pressed=true]').focus({preventScroll:true})
  try{localStorage[key]=name}catch{}
 }
}

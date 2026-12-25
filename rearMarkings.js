// US launch housings. Coordinates are on the 49 x 103 mm rear decal.
// Shared model approvals are separate from simulated, device-specific IDs.
const approvals={
 A1241:['BCGA1241','A1241'], A1303:['BCGA1303A','A1303A'],
 A1332:'E2380A', A1387:'E2430A', A1428:'E2599A', A1532:'E2644A',
 A1549:'E2816A', A1660:'E3085A'
}

function regulatory(c,y){
 c.save()
 c.translate(250,y)
 c.lineWidth=2.5
 c.lineCap='square'
 const stroke=d=>c.stroke(new Path2D(d))
 // FCC monogram, crossed-out wheeled bin, CE mark and alert symbol.
 stroke('M-113 10V-10H-90M-113 -2H-106M-88 -8A9 9 0 1 0 -88 8M-89 -4A5 5 0 1 0 -89 4')
 c.lineWidth=1.2
 stroke('M-78 -9H-61M-76 -8L-75 7H-64L-63 -8M-73 -9V-11H-67V-9M-80 -12L-60 10M-60 -12L-80 10M-64 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0')
 c.fillRect(-79,12,19,2)
 c.lineWidth=3.1
 stroke('M-37 -10A10 10 0 1 0 -37 10M-17 -10A10 10 0 1 0 -17 10M-27 0H-19')
 c.font='24px Arial, sans-serif'
 c.fillText('0682',29,1)
 c.lineWidth=1.8
 stroke('M99 0A11 11 0 1 1 77 0A11 11 0 1 1 99 0M88 -6V1M88 5V6')
 c.restore()
}

export function drawRear(c,{serial,capacity,year,gen,pro,eleven},{name,color}){
 const original=serial==='A1203',plastic=year===2008||year===2009
 const red=name==='(PRODUCT)RED',approval=approvals[serial]
 const [r,g,b]=color.slice(1).match(/../g).map(v=>parseInt(v,16))
 const bright=.299*r+.587*g+.114*b>150
 c.save()
 c.clearRect(0,0,500,1040)
 c.textAlign='center'
 const ink=original?'#363638':bright?'#505055':year===2008?'#909095':year<2012?'#d4d4d7':'#babac0'
 c.fillStyle=c.strokeStyle=ink
 const label=(text,y,size,width=452)=>{
  c.font=size+'px "Helvetica Neue", Helvetica, Arial, sans-serif'
  c.fillText(text,250,y,width)
 }
 const badge=y=>{
  c.lineWidth=1.6
  c.beginPath();c.roundRect(216,y-15,68,30,5);c.stroke()
  label(capacity+'GB',y,18)
 }
 const assembly='Designed by Apple in California  Assembled in China'
 if(!eleven){
  const wordY=original?680:plastic?730:year<=2011?752:year<=2013?779:year===2014?841:864
  label('iPhone',wordY,year<=2011?42:39)
 }
 if(original){
  label(assembly+'  Model No: A1203',726,11)
  label('FCC ID: BCGA1203  Serial No: SIM00000001  IMEI No: 000000000000000',743,11)
  badge(793)
 }else if(approval){
  if(plastic)badge(790)
  const y=plastic?839:year<=2011?812:year<=2013?839:year===2014?898:red?971:944
  const [fcc,ic]=Array.isArray(approval)?approval:['BCG-'+approval,approval]
  label(assembly,y,12)
  label((plastic?'Model No.: ':'Model ')+serial+'  FCC ID: '+fcc+(plastic?'  IC ID: ':'  IC: ')+'579C-'+ic,y+17,12)
  if(year>=2012&&year<=2014)label('IMEI: 000000000000000',y+33,11)
  if(year<=2014)regulatory(c,y+60)
 }
 if(red){
  const y=eleven?957:919
  c.fillStyle=eleven?'#ffe1df':ink
  label('(PRODUCT)',y,15)
  c.font='bold 8px Arial, sans-serif';c.fillText('RED',305,y-5)
 }
 c.translate(250,gen>=17&&pro?644:eleven?520:year>=2014?177:plastic?199:220)
 c.scale(1.12,1.12)
 c.fillStyle=original?'#252527':bright?'#646569':red?'#f6dddd':'#c8c8cd'
 c.fill(new Path2D('M0 -32C-36 -51 -65 -14 -43 29C-21 72 -20 43 4 48C24 54 30 58 48 17C25 7 24 -19 42 -30C24 -47 9 -34 0 -32M0 -39Q-1 -64 25 -69Q26 -45 0 -39'))
 c.restore()
}

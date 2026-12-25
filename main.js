import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {colorPicker} from './finishes'
import {duo,fiveC,models,panel,gen,mini,pro,single,actionButton,capture,model,year,recent,seven,notch,eleven,topInset,fullHeight,body as dimensions,flat,five,screenHeight,four,ios5,curved,capacity,serial} from './models'
import * as T from 'three'
import {surface,c} from './display'
import {inner,unfolded,toggleFold,sideTap,cancelLift,startStroke,mapZoom,draw,action,hold,swipe,hardware,unlockAudio,toggleAudio,typing} from './os'
const $=id=>document.getElementById(id),view=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,1,900)
$('model').innerHTML=models.map(([name])=>'<option value="'+name+'">'+name+(name==='iPhone 18'?' (concept)':'')+'</option>').join('')
$('model').value=model
$('year').textContent=serial==='Concept'?'Concept':year
document.title=model+' · '+year
$('model').onchange=e=>{if(e.target.value!==model)location.search='?model='+encodeURIComponent(e.target.value)}
const renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:true})
const phone=new T.Group();scene.add(phone);camera.position.z=310
function mesh(g,m,x=0,y=0,z=0){
 let o=new T.Mesh(g,m);phone.add(o);o.position.set(x,y,z);return o
}
const solid=color=>new T.MeshBasicMaterial({color})
const chrome=new T.ShaderMaterial({
 vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
 fragmentShader:`varying vec3 n,v;void main(){
 vec3 r=reflect(normalize(v),normalize(n));
 float a=r.y+.27*r.x+.12*r.z;
 float b=.26+.15*r.y+.14*sin(13.*a)+.11*sin(26.*a);
 b+=.66*smoothstep(.56,.64,abs(r.x+.24*r.y))+.7*smoothstep(.76,.8,abs(r.y));
 b+=.65*smoothstep(.2,.23,a)*(1.-smoothstep(.3,.42,a));
 b*=1.-.9*smoothstep(-.13,-.1,a)*(1.-smoothstep(-.05,.01,a));
 gl_FragColor=vec4(vec3(.98,1.,1.03)*b,1.);
 }`
})
const silver=new T.MeshStandardMaterial({color:0xbfc0bf,roughness:.55}),black=new T.MeshStandardMaterial({color:0x17181b}),dark=solid(0x09090a)
scene.add(new T.HemisphereLight(0xffffff,0xcecfda,1.65))
let light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-5,8,9);scene.add(light)
// Rounded perimeter lofts in millimeters
function loft(profiles,mat,smooth=false){
 const steps=smooth?48:24,N=4*(steps+1)
 let pos=[],uv=[],index=[],normals=[]
 profiles.forEach(([w,h,r,z],k)=>{
 for(let j=0;j<N;j++){
 let q=Math.floor(j/(steps+1)),a=(q+j%(steps+1)/steps)*Math.PI/2
 let x=(q===0||q===3?1:-1)*(w/2-r)+r*Math.cos(a),y=(q<2?1:-1)*(h/2-r)+r*Math.sin(a)
 pos.push(x,y,z);uv.push(x/w+.5,y/h+.5)
 if(smooth){
  // Use the profile tangent, independent of the long triangles on each rail.
  const [dw,dr,dz]=profiles[k][4]
  const nx=Math.cos(a),ny=Math.sin(a)
  const outward=(dw/2-dr)*(Math.abs(nx)+Math.abs(ny))+dr
  const length=Math.hypot(dz,outward)
  normals.push(nx*dz/length,ny*dz/length,-outward/length)
 }
 if(k){let b=k*N+j,t=k*N+(j+1)%N;index.push(b-N,t-N,b,t-N,t,b)}
 }
 })
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index)
 if(smooth)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 else g.computeVertexNormals()
 return mesh(g,mat)
}
const [width,height,depth]=dimensions||[67,138.1,6.9]
const edge=width/2, end=height/2, mid=5.56-depth/2
const back=recent?5.56-depth:flat?-1.34:fiveC?5.56-depth:five?-2.04:four?-3.75:curved?-6.51:-5.8
const squared=gen>=12
const panelW=panel?panel[0]*25.4/(mini?476:gen===11?458:460):eleven?64.6:62.4
const panelH=panel?panelW*panel[1]/panel[0]:eleven?139.8:135.1
// Shade the outline and eject hole on the rail itself. The cover inherits
// the exact curvature, finish and reflections of the surrounding metal.
function detailRail(material){
 const bands=recent?`
    float seamDistance=abs(abs(railPos.y)-${(end-15).toFixed(3)});
    float aa=max(0.001,0.5*fwidth(railPos.y));
    float metal=smoothstep(0.5-aa,0.5+aa,seamDistance);
    outgoingLight=mix(vec3(0.012,0.013,0.016)+0.045*outgoingLight,outgoingLight,metal);`:''
 // Paint the fold gap on the rail so it follows the corners.
 const fold=duo?`
    float distanceZ=abs(railPos.z-(${mid.toFixed(3)}));
    float featherZ=max(0.001,0.5*fwidth(railPos.z));
    float gap=1.0-smoothstep(0.34-featherZ,0.34+featherZ,distanceZ);
    outgoingLight=mix(outgoingLight,vec3(0.004),gap);`:''
 const tray=squared?'':`
    vec2 p=railPos.yz-vec2(${recent?'8.0':'9.0'},${mid.toFixed(3)});
    float radiusMM=${recent?'1.28':'1.15'};
    float boundary=length(vec2(max(abs(p.x)-(8.0-radiusMM),0.0),p.y))-radiusMM;
    float hole=length(p+vec2(6.0,0.0))-0.45;
    float feather=max(0.001,0.5*fwidth(boundary));
    float holeAA=max(0.001,0.5*fwidth(hole));
    float seam=1.0-smoothstep(0.085-feather,0.085+feather,abs(boundary));
    float pin=1.0-smoothstep(-holeAA,holeAA,hole);
    if(railPos.x>0.0)outgoingLight=mix(outgoingLight,vec3(0.004),max(seam,pin));`
 material.onBeforeCompile=shader=>{
  const varying='varying vec3 railPos;\n'
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    railPos=position;`)
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',bands+fold+tray+'\n#include <opaque_fragment>')
 }
}
const painters=[]
// Leave room for the studio highlights on white glass and plastic.
function bodyTint(color){
 const tint=new T.Color(color)
 return tint.multiplyScalar(1-.31*T.MathUtils.smoothstep(Math.min(tint.r,tint.g,tint.b),.36,.91))
}
const plastic=new T.MeshStandardMaterial({color:0x191a20,roughness:.17})
{
 // The glass and steel reflect the same fixed studio lights.
 const studio=surface(1024,512)
 const sky=studio.createLinearGradient(0,0,0,512)
 for(const [stop,color] of [[0,'#ffffff'],[.38,'#b5bfcb'],[.47,'#454951'],[.52,'#717780'],[.65,'#ecebea'],[1,'#95999d']])sky.addColorStop(stop,color)
 studio.fillStyle=sky;studio.fillRect(0,0,1024,512)
 studio.translate(512,256);studio.rotate(-.24)
 for(const [x,w,color] of [[-335,112,'#ffffff'],[-195,42,'#242932'],[-65,30,'#ffffff'],[90,90,'#30343b'],[200,120,'#ffffff'],[345,16,'#fafafa']]){
  const panel=studio.createLinearGradient(x,0,x+w,0)
  for(const [position,alpha] of [[0,'00'],[.18,'cc'],[.5,'ff'],[.82,'cc'],[1,'00']])panel.addColorStop(position,color+alpha)
  studio.fillStyle=panel;studio.fillRect(x,-172,w,344)
 }
 const environment=new T.CanvasTexture(studio.canvas)
 environment.mapping=T.EquirectangularReflectionMapping
 environment.colorSpace=T.SRGBColorSpace
 const steel=new T.MeshStandardMaterial({name:'Stainless steel',color:0xced1d4,metalness:.97,roughness:.24,envMap:environment,envMapIntensity:1.3})
 Object.assign(silver,{envMap:environment,metalness:.78,roughness:four?.27:.45,envMapIntensity:1.08})
 if(five)silver.color.setHex(0x666b76)
 if(flat)silver.color.setHex(0xa1a0a3)
 if(!four){
  if(curved)painters.push(({color})=>plastic.color.copy(bodyTint(color)))
  plastic.envMap=environment;plastic.envMapIntensity=.68
 }else if(recent){
  const frame=steel.clone()
  frame.name=notch&&!eleven?'Polished stainless steel':'Anodized aluminum'
  frame.color.setHex(seven?0x303136:eleven?0x424248:0x595960)
  frame.roughness=notch&&!eleven?.15:.38
  const glass=new T.MeshPhysicalMaterial({name:'Rear glass',color:eleven?0x09090c:0x151519,roughness:.15,envMap:environment,envMapIntensity:.68,clearcoat:.35})
  if(duo)frame.name='Titanium'
  if(pro)frame.name=gen>=17?'Aluminum':gen>=15?'Titanium':'Polished stainless steel'
  if(pro||gen>=15){glass.roughness=.53;glass.clearcoat=.09}
  const profile=[]
  for(let i=0;i<=24;i++){
   if(squared){
    // Straight rail with quarter-round transitions into the front and back glass.
    const bevel=gen>=15&&!single?1.45:.68
    const t=Math.min(1,Math.max(-1,(i-12)/6)),a=(i-12-6*t)*Math.PI/12
    const inset=bevel*(1-Math.cos(a))
    profile.push([width-2*inset,height-2*inset,(mini?11:gen>=14?13:12)-inset,mid+t*(depth/2-bevel)+bevel*Math.sin(a)])
    continue
   }
   const a=(i-12)*Math.PI/24,inset=depth/2*(1-Math.cos(a))
   profile.push([width-2*inset,height-2*inset,(notch?12:10.5)-inset,mid+depth/2*Math.sin(a)])
  }
  loft(profile.slice(0,7),seven?frame:glass)
  const rail=frame.clone()
  detailRail(rail)
  loft(profile.slice(6,19),rail)
  loft(profile.slice(18),new T.MeshStandardMaterial({color:0x050508,roughness:.2,envMap:environment}))
  cap(...profile[0],seven?frame:glass,true)
  if(squared)cap(...profile[24],solid(0x030305))
  silver.copy(frame)
  painters.push(({name,color})=>{
   glass.color.copy(bodyTint(color))
   for(const metal of [rail,frame,silver]){
    metal.color.set(color)
    if(name==='Black'||name==='Space Gray')metal.color.multiplyScalar(1.7)
    metal.roughness=name==='Jet Black'?.07:pro&&gen<15||notch&&!eleven?.15:.35
   }
  })
 }else if(flat){
  const aluminum=steel.clone()
  Object.assign(aluminum,{name:'Space gray aluminum',roughness:.46,metalness:.69})
  aluminum.color.setHex(0x99989a)
  // Round the aluminum shell into the curved cover glass.
  const profile=[]
  for(let j=0;j<=20;j++){
   const a=-Math.PI/2+j*Math.PI/20,r=3.45*Math.cos(a)
   profile.push([60.1+2*r,131.2+2*r,7+r,2.11+3.45*Math.sin(a)])
  }
  detailRail(aluminum)
  loft(profile.slice(0,15),aluminum)
  loft(profile.slice(14),new T.MeshStandardMaterial({color:0x08090b,roughness:.16,envMap:environment}))
  cap(60.1,131.2,7,back,aluminum,true)
  const band=new T.MeshStandardMaterial({color:0x69696d,roughness:.72})
  painters.push(({name,color})=>{
   aluminum.color.set(color);silver.color.set(color)
   band.color.setHex(name==='Space Gray'?0x69696d:0xeeeae7)
  })
  for(const sign of [-1,1]){
   mesh(new T.BoxGeometry(60.1,1.45,.05),band,0,sign*54,back)
   for(const side of [-1,1]){
    const vertices=[],indices=[]
    profile.slice(0,13).forEach(([w,,,z],i)=>{
     for(const dy of [-.725,.725])vertices.push(side*(w/2+.025),sign*54+dy,z-.025)
     const k=i*2
     if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
    })
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals()
    band.side=T.DoubleSide;mesh(g,band)
   }
  }
 }else if(fiveC){
  const shell=new T.MeshPhysicalMaterial({color:0x43b9e9,roughness:.22,clearcoat:.65,envMap:environment,envMapIntensity:.65})
  loft([[53.2,118.4,7,back],[56.8,122,8.8,back+.7],[59.2,124.4,10,back+3],[59.2,124.4,10,4.5],[57,122.2,8.7,5.56]],shell)
  cap(53.2,118.4,7,back,shell,true)
  painters.push(({color})=>{shell.color.set(color);silver.color.set(color);silver.metalness=0;silver.roughness=.25})
 }else if(five){
  const slate=steel.clone()
  Object.assign(slate,{name:'Slate aluminum',roughness:.39,metalness:.82})
  slate.color.setHex(0x525867)
  const bevel=slate.clone();bevel.roughness=.13;bevel.color.setHex(0x9296a1)
  const low=[58.6,123.8,9.5,-1.42],high=[58.6,123.8,9.5,4.82]
  loft([[57.2,122.4,8.8,back],low],bevel)
  loft([low,high],slate)
  loft([high,[57,122.2,8.7,5.56]],bevel)
  // Glass ends and aluminum meet edge to edge. Overlapping rear faces
  // fight for depth precision when the phone is tilted.
  const glass=new T.MeshPhysicalMaterial({name:'Black glass',color:0x08090c,roughness:.14,envMap:environment})
  painters.push(({light,color})=>{
   slate.color.set(color);silver.color.set(color)
   bevel.color.setHex(light?0xe3e3e5:0x9296a1)
   glass.color.setHex(light?0xd2d1cf:0x08090c)
  })
  const [width,height,radius]=[57.2,122.4,8.8],seam=47
  const edge=width/2,cornerY=height/2-radius
  const end=new T.Shape()
  end.moveTo(-edge,seam);end.lineTo(edge,seam)
  end.absarc(edge-radius,cornerY,radius,0,Math.PI/2)
  end.absarc(radius-edge,cornerY,radius,Math.PI/2,Math.PI)
  end.closePath()
  const insert=new T.ShapeGeometry(end,24)
  for(const angle of [0,Math.PI]){
   const strip=mesh(insert,glass,0,0,back)
   strip.rotation.set(0,Math.PI,angle)
  }
  mesh(new T.PlaneGeometry(width,2*seam),slate,0,0,back).rotation.y=Math.PI
 }else{
 // Separate the bevels so their normals don't bend the flat sides.
 const lower=[58.6,115.2,9.5,-2.7],upper=[58.6,115.2,9.5,4.3]
 loft([[57,111,8.5,back],[57,111,8.5,-3],[58.2,114.8,9.3,-2.9],lower],steel)
 loft([lower,upper],steel)
 loft([upper,[58.2,114.8,9.3,4.5],[57,111,8.5,4.6],[57,111,8.5,5.56]],steel)
 const glass=new T.MeshPhysicalMaterial({
  name:'Black glass',color:0x060709,metalness:0,roughness:.14,
  ior:1.5,specularIntensity:.5,envMap:environment,envMapIntensity:.65
 })
 painters.push(({light})=>{
  glass.name=light?'White glass':'Black glass'
  glass.color.setHex(light?0xd2d1cf:0x060709)
 })
 cap(57,111,8.5,back,glass,true)
 }
}
// Apple iPhone 3G mechanical drawing, millimeters. Both plastic models
// share the enclosure. The shoulder interpolation is an estimate.
function plasticProfile(back){
 const rings=Array.from({length:65},(_,j)=>{
  const a=j*Math.PI/128,u=Math.sin(a),v=Math.cos(a),h=.85-back
  return [26+35.87*u,79.4+35.87*u,4+6.5*u,back+h*(1-v)*(1-.4*v),
   [35.87*v,6.5*v,h*u*(1.4-.8*v)]]
 })
 rings.push([61.87,115.27,10.5,3.25,[0,0,1]])
 return rings
}
function plasticPrint(casing,plate,ink,mesh){
 // Reuse the molded surface so the lettering wraps without floating.
 for(const part of [casing,plate]){
  const g=part.geometry.clone(),{position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++)uv.setXY(i,.5+(part===plate?1:-1)*p.getX(i)/49,.5+p.getY(i)/103)
  const layer=mesh(g,ink,0,0,part.position.z-.018)
  layer.rotation.copy(part.rotation)
 }
}
function plasticLens(circle,back,chrome,dark,solid){
 // Evaluate the same expanding rounded rectangles at every lens vertex.
 function height(x,y){
  let lo=0,hi=1
  for(let i=0;i<18;i++){
   const u=(lo+hi)/2,r=4+6.5*u
   if(Math.hypot(Math.max(0,x-13-17.935*u+r),Math.max(0,y-39.7-17.935*u+r))>r)lo=u
   else hi=u
  }
  const v=Math.sqrt(1-hi*hi)
  return back+(.85-back)*(1-v)*(1-.4*v)
 }
 for(const [i,[r,m]] of [[2.665,chrome],[2.28,dark],[1.68,solid(0x343745)],[1.2,solid(0x0a0e1b)],[.7,solid(0x212845)],[.28,solid(0x818ab7)]].entries()){
  const x=20.3+(i===5?.3:0),y=47.55+(i===5?.3:0)
  const lens=circle(x,y,back,r,m),p=lens.geometry.attributes.position
  for(let j=0;j<p.count;j++)p.setZ(j,back-height(x-p.getX(j),y+p.getY(j))+.06+i*.04)
  lens.geometry.computeVertexNormals()
 }
}
let plasticCasing,plasticPlate
if(!four){
 // Quarter ellipse tangent to the rear plate and to the vertical button strip.
 // The plastic models sweep farther toward the front than the aluminum shell.
 const shoulder=curved?.85:.15
 const shell=Array.from({length:41},(_,j)=>{
  const angle=j*Math.PI/80,u=Math.sin(angle),v=Math.cos(angle)
  return [49+12*u,103+12*u,6+4.5*u,back+(shoulder-back)*(1-v),
   [12*v,4.5*v,(shoulder-back)*u]]
 })
 shell.push([61,115,10.5,3.25,[0,0,1]])
 plasticCasing=loft(curved?plasticProfile(back):shell,curved?plastic:silver,true)
 plasticCasing.name='rounded casing'
 silver.onBeforeCompile=s=>{s.vertexShader='varying float height;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheight=position.y;');s.fragmentShader='varying float height;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(height < -35.)diffuseColor.rgb=vec3(.009,.010,.014);')}
 // Keep the polished lip continuous over its crown and back down to the glass.
 const lip=new T.CubicBezierCurve(
  new T.Vector2(30.55,3.52),new T.Vector2(30.99,5.03),
  new T.Vector2(29.09,6.35),new T.Vector2(28.35,5.55))
 const bezel=lip.getPoints(36).map(({x,y},j)=>{
  const t=lip.getTangent(j/36)
  return [2*x+(curved?.87:0),2*x+54+(curved?.27:0),x-20,y,[2*t.x,t.x,t.y]]
 })
 loft([curved?plasticProfile(back).at(-1):shell.at(-1),bezel[0]],dark,true)
 loft(bezel,chrome,true).name='rounded bezel'
}
function cap(w,h,r,z,m,reverse=false){
 let s=new T.Shape();s.moveTo(w/2,h/2-r)
 for(let j=0;j<4;j++)s.absarc((j===0||j===3?1:-1)*(w/2-r),(j<2?1:-1)*(h/2-r),r,j*Math.PI/2,(j+1)*Math.PI/2)
 let g=new T.ShapeGeometry(s,24),p=g.attributes.position
 for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5)
 let o=mesh(g,m,0,0,z);if(reverse)o.rotation.y=Math.PI;return o
}
function material(ctx){
 let map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshBasicMaterial({map,transparent:true})
}
if(curved)plasticPlate=cap(26,79.4,4,back,plastic,true)
else if(!four)cap(49,103,6,back,silver,true)
let rear=surface(500,1040,2)
rear.fillStyle='#191a1e';if(year===2007)rear.fillRect(0,870,500,180)
rear.fillStyle=year===2007?'#393a3d':year===2008?'#87878a':'#c2c3c7';rear.textAlign='center'
if(flat)rear.fillStyle=recent?'#87888d':'#434349'
if(!eleven){
rear.font='39px Helvetica';rear.fillText('iPhone',250,722)
if(!recent||seven){
rear.font='12px Helvetica';rear.fillText('Designed by Apple in California   Assembled in China',250,789)
rear.fillText('Model No: '+serial,250,806)
rear.font='23px Helvetica';rear.fillText('FCC   CE  0682   ⓘ',250,839)
if(!four){rear.strokeStyle=rear.fillStyle;rear.beginPath();rear.roundRect(216,744,68,24,5);rear.stroke();rear.font='17px Helvetica';rear.fillText(capacity+'GB',250,757)}
}}
rear.translate(250,gen>=17&&pro?644:eleven?520:flat?177:233);rear.scale(1.12,1.12);rear.fill(new Path2D('M0 -32C-36 -51 -65 -14 -43 29C-21 72 -20 43 4 48C24 54 30 58 48 17C25 7 24 -19 42 -30C24 -47 9 -34 0 -32M0 -39Q-1 -64 25 -69Q26 -45 0 -39'))
if(curved)plasticPrint(plasticCasing,plasticPlate,material(rear),mesh)
else cap(49,103,6,back-(flat||five ? .05 : .015),material(rear),true)
// The emitter faces out of the back. Both Duo leaves share this material,
// so switching displays preserves the LED state without a second light.
const glow=new T.ShaderMaterial({
 transparent:true,depthWrite:false,visible:false,
 vertexShader:`varying vec2 p;
 void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;
 void main(){
  float d=length(p);
  float core=1.-smoothstep(1.8,2.6,d);
  float halo=exp(-.25*max(d-2.,0.))*(1.-smoothstep(11.,18.,d));
  gl_FragColor=vec4(mix(vec3(1.,.92,.67),vec3(1.),halo),max(core,.92*halo));
 }`
})
function emitter(x,y,z){
 const halo=circle(x,y,z,18,glow)
 halo.name='Flashlight'
 // Keep the halo out of the pointer raycaster, including the unfolded clone.
 halo.layers.set(1)
 camera.layers.enable(1)
}
const faceH=five?1222:1110, lensY=five?54:47
if(recent){
 // Lens stack sits above the glass. X has a vertical pill, 11 a raised square.
 const x=edge-(notch?12:11),y=end-(notch?12:10)
 function lens(cy,z,xPos=x,scale=1){
  const rim=mesh(new T.CylinderGeometry(5.35*scale,5.35*scale,1.05,64),silver,xPos,cy,z-.49)
  rim.rotation.x=Math.PI/2
  for(const [i,r] of [5,4.45,3.55,2.8,1.75].entries())
   circle(xPos,cy,z-1.04-i*.04,r*scale,solid([0x08090c,0x151720,0x07080b,0x232639,0x070a18][i]))
  circle(xPos+.7,cy+.8,z-1.25,.53,solid(0x526288))
 }
 function flash(fx,fy,z){
  circle(fx,fy,z,2.2,silver);circle(fx,fy,z-.05,1.9,solid(0xffefcc))
  circle(fx-.44,fy+.44,z-.09,.8,solid(0xfff9ea))
  emitter(fx,fy,z-.14)
 }
 if(duo||pro&&gen>=17){
  const w=width-9,h=duo?23:39,cy=end-5-h/2,z=back-2.1
  const platform=loft([[w-2,h-2,9,z],[w-1,h-1,9.5,z+.22],[w,h,10,back-.02]],silver)
  platform.position.y=cy;platform.name="camera plateau"
  cap(w-2,h-2,9,z,silver,true).position.y=cy
  const x=w/2-11.5
  if(duo){
   lens(cy,z-.04,x,1.38);lens(cy,z-.04,x-18,1.38)
   flash(-x,cy,z-.06)
  }else{
   for(const sign of [-1,1])lens(cy+sign*8.85,z-.04,x,1.56)
   lens(cy,z-.04,x-15.6,1.56)
   flash(-x,cy+10,z-.06)
   circle(-x,cy,z-.09,.82,dark)
   circle(-x,cy-10,z-.08,3.5,dark)
   circle(-x,cy-10,z-.1,2.8,solid(0x22232a))
   const inset=cap(width-15,height-57,9,back-.028,solid(0xeeeeee),true)
   inset.position.y=-20
   painters.push(({color})=>inset.material.color.set(color).lerp(new T.Color(0xffffff),.065))
  }
 }else if(panel&&notch){
  const vertical=gen>=16&&!pro, diagonal=!pro&&!vertical&&gen>=13
  const size=pro?(gen>=14?38:gen===13?35:gen===12?31:29):gen===12?27:31
  const w=vertical?16:size,h=single?16:vertical?33:size
  const cx=edge-5-w/2,cy=end-5-h/2,r=vertical?7.99:8
  const z=back-(single?.35:gen>=13?1.65:1)
  loft([[w-.8,h-.8,r-.4,z],[w,h,r,z+.28],[w,h,r,back]],silver).position.set(cx,cy,0)
  const base=cap(w-.8,h-.8,r-.4,z,silver,true)
  base.position.set(cx,cy,z)
  const dx=vertical?0:size*.234,dy=single?0:h*.237,scale=vertical?1.28:size/24
  lens(cy+dy,z-.04,cx+dx,scale)
  if(!single)lens(cy-dy,z-.04,cx+(diagonal?-dx:dx),scale)
  if(pro)lens(cy,z-.04,cx-dx,scale)
  const fx=vertical?cx-13:cx-dx
  flash(fx,cy+(pro||diagonal?h*.334:0),z-.06)
  if(pro&&gen>=12){
   circle(fx,cy-h*.337,z-.06,3.3,dark)
   circle(fx,cy-h*.337,z-.09,2.7,solid(0x22232a))
  }
  if(diagonal)circle(cx+size*.32,cy-size*.32,z-.13,.65,dark)
  else if(pro)circle(cx-size*.39,cy-size*.29,z-.13,.65,dark)
  else circle(vertical?cx-3:fx,cy-(vertical?0:h*.33),z-.13,.62,dark)
 }else if(notch){
  const cx=eleven?x-5:x,cy=y-6.5
  for(let j=0;j<2;j++){
   const w=eleven?26:12.6,h=eleven?27:26
   const top=eleven&&j?solid(0x29292e):dark
   if(eleven&&j)painters.push(({color})=>top.color.set(color).multiplyScalar(.8))
   const island=cap(w-j,h-j,6.2-j*.5,back-.84-j*.06,j?top:silver,true)
   island.position.set(cx,cy,island.position.z)
   if(!j)loft([[w,h,6.2,back-.84],[w,h,6.2,back]],silver).position.set(cx,cy,0)
  }
  lens(y,back-.92);lens(y-13,back-.92)
  flash(eleven?x-11:x,cy,back-1)
  circle(eleven?x-11:x+4,eleven?cy-6:cy,back-1,.7,dark)
 }else{
  lens(y,back);flash(x-12,y,back-.11);circle(x-7.5,y,back-.12,.68,dark)
 }
}
if(notch){
 if(!squared)cap(width-depth,height-depth,12-depth/2,5.56,solid(0x030305))
 // The speaker and sensors occupy the cutout above the display.
 const y=gen>=13?end-1.19:panel?panelH/2-2.4:eleven?67.3:65.1
 mesh(new T.BoxGeometry(10,1.1,.03),solid(0x292a30),0,y,5.65)
 for(let i=-12;i<=12;i++)mesh(new T.BoxGeometry(.16,.8,.04),dark,i*.38,y,5.69)
 if(gen<13)for(const [r,col] of [[1.2,0x161821],[.78,0x252842],[.45,0x0b0d16]])
  mesh(new T.CircleGeometry(r,32),solid(col),-8,y,5.72-r*.04)
}else if(flat){
 const front=surface(601,1312,2)
 const frontMat=material(front)
 painters.push(({light,color})=>{
 front.fillStyle=light?'#f7f7f7':'#090a0c';front.fillRect(0,0,601,1312)
 function detail(x,y,w,h,color){
  front.beginPath();front.roundRect(x-w/2,y-h/2,w,h,h/2);front.fillStyle=color;front.fill()
 }
 detail(300,55,112,16,'#222326');detail(300,55,109,13,'#020203')
 for(let i=250;i<352;i+=3)for(let j=51;j<61;j+=3)detail(i,j,1,1,'#565656')
 detail(208,55,23,23,'#010103');detail(208,55,13,13,'#20243b');detail(300,24,11,11,'#151519')
 const ring=front.createLinearGradient(251,1210,354,1300)
 ;(light?['#fff',color,'#999','#fff',color]:['#999','#292929','#555','#ddd','#222']).forEach((v,i)=>ring.addColorStop(i/4,v))
 detail(300,1257,109,109,ring);detail(300,1257,100,100,light?'#f7f7f7':'#09090b')
 frontMat.map.needsUpdate=true
 })
 cap(60.1,131.2,7,5.56,frontMat)
 if(!recent){
 const rim=mesh(new T.CylinderGeometry(3.7,3.7,.85,64),silver,23.2,59.5,back-.39)
 rim.rotation.x=Math.PI/2
 for(const [r,z,m] of [[3.5,.85,dark],[2.3,.87,solid(0x202333)],[1.6,.9,dark],[.83,.92,solid(0x303857)]])circle(23.2,59.5,back-z,r,m)
 circle(17.7,59.5,back-.06,.65,dark)
 circle(13.5,59.5,back-.06,2.2,silver);circle(13.5,59.5,back-.09,1.96,solid(0xffedce))
 emitter(13.5,59.5,back-.14)
 }
}else{
const face=surface(570,faceH,2),faceMat=material(face)
painters.push(({light})=>{
const gl=face.createLinearGradient(0,0,475,1110)
;['#36383c','#15171a','#070708','#131417','#040405'].forEach((v,i)=>gl.addColorStop(i/4,v))
face.fillStyle=light?'#f4f3f2':gl;face.fillRect(0,0,570,faceH)
function pill(x,y,w,h,r,color){face.fillStyle=color;face.beginPath();face.roundRect(x-w/2,y-h/2,w,h,r);face.fill()}
face.save();if(five)face.translate(0,7)
pill(285,93,118,22,11,'#555');pill(285,91,116,21,11,'#030304')
for(let i=-50;i<=50;i+=3)for(let j=-5;j<6;j+=3)pill(285+i,93+j,1.3,1.3,.6,'#484848')
face.restore();face.save();if(five)face.translate(0,131)
let hg=face.createLinearGradient(285,945,285,1079);hg.addColorStop(0,'#020203');hg.addColorStop(.58,'#09090a');hg.addColorStop(1,'#4a4a4d')
pill(285,1012,136,136,68,light?'#d6d5d4':'#000');pill(285,1012,131,131,66,light?'#fff':hg);face.strokeStyle='#bbb';face.lineWidth=4;face.beginPath();face.roundRect(260,987,50,50,11);face.stroke()
face.restore()
pill(285,faceH/2,510,five?899:760,3,'#020204')
if(four){
 pill(five?285:188,five?49:93,25,25,13,'#030305');pill(five?285:188,five?49:93,13,13,7,'#262b40')
}
faceMat.map.needsUpdate=true
})
if(four){
 if(five)circle(17.2,lensY,back-.1,.6,dark)
 circle(14,lensY,back-.1,2.3,silver);circle(14,lensY,back-.15,1.8,solid(0xfff5db))
 emitter(14,lensY,back-.2)
}
cap(57,faceH/10,8.5,5.56,faceMat)
}
const screen=notch?cap(panelW,panelH,squared?(mini?8.4:gen>=14?10.8:9):eleven?7.1:8.1,5.59,material(c)):mesh(new T.PlaneGeometry(flat?58.5:50,flat?104.05:screenHeight*50/320),material(c),0,0,5.59)
// Shade the display in linear light using the actual angle to the cover glass.
screen.material.onBeforeCompile=shader=>{
 const varyings='varying vec3 eyeRay, glassNormal;\n'
 shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  eyeRay=-mvPosition.xyz;
  glassNormal=normalMatrix*vec3(0.,0.,1.);`)
 shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 eye=normalize(eyeRay), N=normalize(glassNormal);
  float angle=1.-clamp(dot(eye,N),0.,1.);
  float glare=smoothstep(0.14,0.97,dot(reflect(-eye,N),normalize(vec3(-.83,.48,.16))));
  outgoingLight *= 1.-${four?'0.35':'0.84'}*angle;
  outgoingLight += vec3(.86,.92,1.)*(${four?'0.012':'0.068'}*angle+.028*glare+.06*pow(angle,4.));
  #include <opaque_fragment>`)
}
function circle(x,y,z,r,m,axis='z'){
 let o=mesh(new T.CircleGeometry(r,56),m,x,y,z)
 if(axis==='z')o.rotation.y=Math.PI
 else o.rotation.x=y>0?-Math.PI/2:Math.PI/2
 return o
}
if(curved)plasticLens(circle,back,chrome,dark,solid)
else if(!flat)for(let [r,m] of [[3.4,chrome],[2.9,dark],[2.15,solid(0x343745)],[1.55,solid(0x0a0e1b)],[.9,solid(0x212845)]])circle(21,lensY,back-.2+r*.04,r,m)
if(!flat&&!curved)circle(21.4,lensY+.4,back-.25,.38,solid(0x818ab7))
function key(x,y,z,w,h,m,id,side=false){
 let s=new T.Shape(),r=h/2;s.absarc(w/2-r,0,r,-Math.PI/2,Math.PI/2);s.absarc(-w/2+r,0,r,Math.PI/2,1.5*Math.PI)
 let o=mesh(new T.ExtrudeGeometry(s,{depth:.52,bevelThickness:.2,bevelSize:.18,bevelSegments:5}),m,x,y,z)
 if(side)o.rotation.set(0,-Math.PI/2,Math.PI/2)
 else o.rotation.x=y>0?-Math.PI/2:Math.PI/2
 o.name=id||'';return o
}
let mute,muteMark
if(recent){
 key(edge-.05,35,mid,notch?17:11,2.4,silver,'power',true).rotation.y=Math.PI/2
 for(const [id,y] of [['up',36],['down',23]])key(.05-edge,y,mid,10,2.4,silver,id,true)
 if(capture)key(edge-.23,-end+33,mid,16,3.2,dark,'capture',true).rotation.y=Math.PI/2
 if(actionButton)key(.05-edge,49,mid,7,2.5,silver,'mute',true)
 else if(!duo){
 key(.05-edge,49,mid,6,3,dark,'mute',true)
 muteMark=mesh(new T.BoxGeometry(.08,4.9,.8),solid(0xf46b1b),-edge-.52,49,mid+.8)
 mute=key(-edge-.35,49,mid,5.6,1.4,silver,'mute',true)
 }
 key(0,-end+.56,mid,gen>=15?9.2:8.4,gen>=15?3.15:2.65,dark)
 for(const sign of [-1,1]){
  circle(sign*6,-end-.06,mid,.6,dark,'y')
  for(let i=0;i<6;i++)circle(sign*(9+i*2.4),-end-.07,mid,.8,dark,'y')
 }
 if(squared&&gen<14){
 key(edge-.36,8,mid,16,2.7,dark,'',true).rotation.y=Math.PI/2
 key(edge-.33,8,mid,15.7,2.42,silver,'',true).rotation.y=Math.PI/2
 mesh(new T.CircleGeometry(.45,24),dark,edge+.44,2,mid).rotation.y=Math.PI/2
 }
}else if(flat){
 key(33.45,37,2.1,11,2.3,silver,'power',true).rotation.y=Math.PI/2
 key(-33.45,36,2.1,10,2.3,silver,'up',true)
 key(-33.45,23,2.1,10,2.3,silver,'down',true)
 key(-33.44,49,2,6,3,dark,'mute',true)
 muteMark=mesh(new T.BoxGeometry(.07,4.9,.8),solid(0xf46b1b),-33.99,49,2.9)
 mute=key(-33.87,49,2.6,5.6,1.4,silver,'mute',true)
 key(0,-68.43,2.1,8.3,2.6,dark)
 for(let j=0;j<6;j++)circle(11+j*2.4,-69.08,2.1,.84,dark,'y')
 for(const x of [-6.8,6.8,-17])circle(x,-69.09,2.1,.55,dark,'y')
 for(const [r,m] of [[2.45,silver],[2.05,dark]])circle(-22,-69.16+r*.025,2.1,r,m,'y')
}else{
key(16,five?61.72:(curved?57.505:57.37),five?1.8:1,10,2.9,four?silver:chrome,'power')
if(fiveC){
 for(const [id,y] of [['up',32],['down',21]])key(-29.55,y,1,8,2.7,silver,id,true)
}else if(four){
 for(let y of [21,32]){
  key(-29.3,y,1,5,5,silver,'volume',true)
  mesh(new T.BoxGeometry(.03,.32,2.6),dark,-30.03,y,1).name='volume'
  if(y===32)mesh(new T.BoxGeometry(.03,2.6,.32),dark,-30.03,y,1).name='volume'
 }
 // Insulating breaks in the GSM frame and a recessed micro-SIM tray.
 for(let x of (fiveC?[]:[-29.3,29.3]))mesh(new T.BoxGeometry(.04,1.15,five?6.24:7.04),dark,x,five?-48:-35,five?1.7:.8)
 if(ios5){
  for(let x of [-29.3,29.3])mesh(new T.BoxGeometry(.04,1.15,five?6.24:7.04),dark,x,48,five?1.7:.8)
 }else mesh(new T.BoxGeometry(1.15,.04,7.04),dark,-11,57.6,.8)
 const tray=new T.Shape()
 tray.absarc(0,7,1.55,0,Math.PI)
 tray.absarc(0,-7,1.55,Math.PI,2*Math.PI)
 const outline=new T.BufferGeometry().setFromPoints(tray.getPoints(20))
 const seam=new T.LineLoop(outline,new T.LineBasicMaterial({color:0x333337}))
 seam.rotation.y=Math.PI/2;seam.position.set(29.32,-6,.8);phone.add(seam)
 mesh(new T.CircleGeometry(.48,24),dark,29.34,-12.9,.8).rotation.y=Math.PI/2
}else key((curved?-30.875:-30.44),26,1,21,3.1,chrome,'volume',true)
key(four?-29.3:(curved?-30.915:-30.48),44,1,6,3.2,dark,'mute',true)
muteMark=mesh(new T.BoxGeometry(.06,4.9,.85),solid(0xf46b1b),four?-29.83:(curved?-31.445:-31.01),44,1.9)
mute=key(four?-29.8:(curved?-31.415:-30.98),44,1.6,5.6,1.4,chrome,'mute',true)
if(!four){key(0,(curved?56.965:56.83),1,18,2.8,dark);key(0,(curved?57.005:56.87),1,17.7,2.5,silver)
circle(7,(curved?57.785:57.65),1,.5,dark,'y')}
if(five){
 for(let [r,m] of [[2.4,chrome],[2.1,dark],[1.8,solid(0x252528)]])circle(-20,-62.04+r*.04,1.76,r,m,'y')
 key(0,-61.22,1.76,9,2.8,chrome);key(0,-61.31,1.76,8.1,2.1,dark)
 for(let side of [-1,1]){
  circle(side*6,-61.93,1.76,.72,silver,'y')
  circle(side*6,-61.95,1.76,.33,dark,'y')
  for(let j=0;j<(side<0?5:10);j++)for(let z of [1,2.5])circle(side*(8.4+j*1.42),-61.94,z,.52,dark,'y')
 }
}else{
for(let [r,m] of [[2.8,chrome],[2.25,dark],[1.83,solid(0x222222)],[1.65,dark]])circle(-18,(four?57.76:(curved?57.815:57.68))-r*.05,1,r,m,'y')
const portY=four?-56.91:(curved?-57.035:-56.9)
key(0,portY,1,22,3.4,chrome);key(0,portY-.1,1,21.4,2.9,dark);key(0,portY-.14,1,18,.6,solid(0x777777))
for(let j of [-1,1])for(let i=0;i<9;i++)for(let k=-1;k<=1;k++)circle(j*(13.5+i),four?-57.62:(curved?-57.675:-57.54),1+k,.38,dark,'y')
}
}
let openedScreen,closedParts,openParts
if(duo){
 // The cover and camera sit on opposite leaves. Reuse the camera and
 // engraving on the right leaf when switching to the inner display.
 mesh(new RoundedBoxGeometry(.85,height-26,9.4,6,.42),silver,-edge+.16,0,mid).name='hinge'
 closedParts=phone.children.slice()
 const w=164.6,h=117.8,b=5.56-5.2
 const rim=[]
 for(const side of [-1,1])for(let j=0;j<=8;j++){
  const angle=(j+(side<0?-8:0))*Math.PI/16
  const inset=.5*(1-Math.cos(angle))
  rim.push([w-2*inset,h-2*inset,11.5-inset,(side<0?b+.5:5.06)+.5*Math.sin(angle)])
 }
 loft(rim,silver).name='inner frame'
 cap(w-1,h-1,11,5.56,dark)
 cap(w-1,h-1,11,b,silver,true)
 cap(77.2,112.3,9,b-.06,dark,true).position.x=-41.15
 cap(.7,h-1.4,.35,b-.06,dark,true)
 openedScreen=cap(2670*25.4/430,1878*25.4/430,8.8,5.59,material(inner))
 openedScreen.material.onBeforeCompile=screen.material.onBeforeCompile
 for(const part of closedParts){
  if(part.position.z<back||part.name==="camera plateau"){
   const other=part.clone()
   other.position.x+=40.25
   other.position.z+=b-back
   phone.add(other)
  }
 }
 key(w/2-.05,27,2.96,15,2.4,silver,'power',true).rotation.y=Math.PI/2
 key(w/2-.23,-25,2.96,16,3.2,dark,'capture',true).rotation.y=Math.PI/2
 for(const [id,y] of [['up',31],['down',18]])key(.05-w/2,y,2.96,10,2.4,silver,id,true)
 key(41,-end+.56,2.96,9.2,2.65,dark)
 openParts=phone.children.slice(closedParts.length)
 for(const part of openParts)part.visible=false
 $('fold').hidden=false
 $('fold').onclick=()=>{
  const open=toggleFold()
  for(const part of closedParts)part.visible=!open
  for(const part of openParts)part.visible=open
  $('fold').textContent=open?'Fold':'Unfold'
  resize()
 }
}
let zoom=1,panX=0,panY=0,target=null,dirty=true,drag=null,pointers=new Map(),distance
colorPicker($('finishes'),(name,color)=>{
 const light=!fiveC&&four&&!notch&&(name==='White'||name==='White & Silver'||['Silver','Gold','Rose Gold'].includes(name)||seven&&name==='(PRODUCT)RED')&&!model.includes(' SE')
 for(const paint of painters)paint({light,color,name})
 dirty=true
})
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2.5));renderer.setSize(w,h)
 camera.aspect=w/h
 let available=Math.min(h-(w<620?153:135),h*.792,w*(unfolded?.66:duo?1.24:1.55))
 camera.zoom=zoom*available/h*2*305*Math.tan(13*Math.PI/180)/(recent?height+1:flat?139:five?125:116)
 camera.setViewOffset(w,h,-panX,(w<620?7:22)-panY,w,h)
 camera.updateProjectionMatrix()
 $('shadow').style.top=(h/2+available*.535-(w<620?7:22))+'px'
 $('shadow').style.opacity=zoom>1.1||panY?0:1
 $('percent').textContent=Math.round(zoom*100)+'%';dirty=true
}
globalThis.addEventListener('resize',resize);resize()
function scale(n){zoom=Math.max(.55,Math.min(2.7,n));resize()}
function goto(rear){target=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rear?Math.PI:0);panX=panY=0;resize()}
$('front').onclick=()=>goto(false);$('back').onclick=()=>goto(true);$('reset').onclick=()=>{scale(1);goto(false)}
$('less').onclick=()=>scale(zoom-.15);$('more').onclick=()=>scale(zoom+.15)
$('sound').onclick=()=>{let off=toggleAudio();$('waves').setAttribute('d',off?'M16 9l6 6m0 -6l-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14');$('sound').title=off?'Enable audio':'Mute audio'}
const ray=new T.Raycaster()
function hit(e){
 ray.params.Line.threshold=.08
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 let h=ray.intersectObjects(duo?(unfolded?openParts:closedParts):phone.children)[0]
 if(!h)return {}
 let {x,y,z}=phone.worldToLocal(h.point)
 if(h.object===openedScreen){
  const u=h.uv.x*2
  return {id:u<1?'launcher':'screen',x:(u<1?u:u-1)*320,y:(1-h.uv.y)*fullHeight-topInset}
 }
 if(h.object===screen)return {id:'screen',x:h.uv.x*320,y:(1-h.uv.y)*fullHeight-topInset}
 if(!notch&&z>5&&Math.hypot(x,y+(flat?60.1:five?53.2:45.7))<7.7)return {id:'home'}
 if(flat)return {id:h.object.name}
 if(h.object.name==='volume'||x<-29&&Math.abs(y-26)<11)return {id:y>26?'up':'down'}
 if(x<-29&&Math.abs(y-44)<4)return {id:'mute'}
 if(y>(five?60:55.7)&&Math.abs(x-16)<6)return {id:'power'}
 return {id:h.object.name}
}
function pinch(){let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
view.oncontextmenu=e=>e.preventDefault()
let mapAnchor
view.onwheel=e=>{
 e.preventDefault()
 if(!mapZoom(hit(e),-e.deltaY*.004))scale(zoom*Math.exp(-e.deltaY*.0015))
}
view.onpointerdown=e=>{
 e.preventDefault();
 unlockAudio();pointers.set(e.pointerId,e);view.setPointerCapture(e.pointerId)
 if(pointers.size>1){
  distance=pinch()
  const [a,b]=pointers.values()
  const p=hit({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2})
  mapAnchor=drag?.id==='screen'&&hit(e).id==='screen'&&mapZoom(p,0)?p:null
  cancelDrag();return
 }
 drag={...hit(e),start:e,last:e,time:performance.now(),pan:e.button!==0}
 if(!drag.pan&&drag.id==='screen')drag.ink=startStroke(drag)
}
view.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){view.style.cursor=hit(e).id?'pointer':'grab';return}
 pointers.set(e.pointerId,e)
 if(pointers.size===2){
  const d=pinch()
  if(d&&distance){
   if(mapAnchor)mapZoom(mapAnchor,Math.log2(d/distance))
   else scale(zoom*d/distance)
  }
  distance=d;return
 }
 if(!drag)return
 if(drag.ink){drag.ink(hit(e),false);return}
 let dx=e.clientX-drag.last.clientX,dy=e.clientY-drag.last.clientY
 if(Math.hypot(e.clientX-drag.start.clientX,e.clientY-drag.start.clientY)>4)drag.moved=true
 if(!drag.moved)return
 drag.last=e
 if(drag.pan){panX+=dx;panY+=dy;resize()}
 else if(drag.id==='launcher')return
 else if(drag.id==='screen'){swipe(drag,hit(e),false)}
 else{
 target=null;phone.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(...(e.shiftKey?[0,0,dx*.01]:[dy*.009,dx*.009,0]))));dirty=true
 }
}
view.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(!drag)return
 if(drag.ink)drag.ink(hit(e),true)
 else if(!drag.pan&&(!drag.held||drag.moved&&drag.id==='screen')){
 if(drag.id==='screen'){if(drag.moved)swipe(drag,hit(e),true);else action(drag.x,drag.y)}
 else if(!drag.moved&&drag.id==='launcher')sideTap(drag.x,drag.y)
 else if(!drag.moved&&drag.id)hardware(drag.id,performance.now()-drag.time>900)
 }
 drag=null
}
function cancelDrag(){
 if(drag?.ink)drag.ink({},true)
 if(drag?.id==='screen'&&drag.moved&&!drag.pan&&drag.mapX===undefined&&!cancelLift())swipe(drag,{x:drag.x,y:drag.oy??drag.y},true)
 drag=null
}
view.onpointercancel=e=>{pointers.delete(e.pointerId);cancelDrag()}
document.addEventListener('keydown',e=>{
 if(e.target===$('model')||e.metaKey||e.ctrlKey||document.querySelector('dialog').open)return
 unlockAudio()
 if(typing(e))return
 if(ios5&&e.key.toLowerCase()==='s'&&!e.repeat){hardware('home',true);return}
 const id=({h:'home',Escape:'home',p:'power',m:'mute','+':'up','=':'up','-':'down'})[e.key]
 if(id)hardware(id)
})
function tick(){
 if(target){phone.quaternion.slerp(target,.19);if(phone.quaternion.angleTo(target)<.001){phone.quaternion.copy(target);target=null}dirty=true}
 if(ios5&&drag?.id===(notch?'power':'home')&&!drag.pan&&!drag.moved&&!drag.held&&performance.now()-drag.time>=750){
  drag.held=true;hardware('home',true)
 }
 if(drag?.id==='screen'&&!drag.ink&&!drag.pan&&!drag.moved&&drag.held===undefined&&performance.now()-drag.time>=600){
  drag.held=hold(drag.x,drag.y)
 }
 let state=draw(drag,phone.quaternion)
 if(state){glow.visible=state.torchOn;(unfolded?openedScreen:screen).material.map.needsUpdate=true;if(muteMark)muteMark.visible=state.silent;if(mute)mute.position.z=(recent?mid-1.1:flat?1:0)+(state.silent?.35:1.6);dirty=true}
 if(dirty){
 $('front').classList.toggle('active',Math.abs(phone.quaternion.w)>.999)
 $('back').classList.toggle('active',Math.abs(phone.quaternion.y)>.999)
 renderer.render(scene,camera);dirty=false
 }
 requestAnimationFrame(tick)
}
tick()

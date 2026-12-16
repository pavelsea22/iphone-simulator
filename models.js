const base=[0,1,2,3,4,5,6,7]
export const utilities=[16,9,19,20]
export const models=[
 ['iPhone','iPhone OS 1.0',8,'A1203',[...base,8,9,10,11]],
 ['iPhone 3G','iPhone OS 2.0',8,'A1241',[...base,8,9,10,11,17,18,16]],
 ['iPhone 3GS','iPhone OS 3.0',16,'A1303',[...base,20,10,8,9,11,17,18,19,16]],
 ['iPhone 4','iOS 4.0',16,'A1332',[...base,10,8,17,18,21,11]]
]
const selected=new URLSearchParams(globalThis.location?.search).get('model')
const index=Math.max(0,models.findIndex(([name])=>name===selected))
export const [model,version,capacity,serial,layout]=models[index]
export const year=2007+index, four=index===3, curved=index===1||index===2, modern=index>=2

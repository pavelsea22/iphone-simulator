const base=[0,1,2,3,4,5,6,7]
export const utilities=[16,9,19,20]
export const models=[
 ['iPhone','iPhone OS 1.0',8,'A1203',[...base,8,9,10,11]],
 ['iPhone 3G','iPhone OS 2.0',8,'A1241',[...base,8,9,10,11,17,18,16]],
 ['iPhone 3GS','iPhone OS 3.0',16,'A1303',[...base,20,10,8,9,11,17,18,19,16]],
 ['iPhone 4','iOS 4.0',16,'A1332',[...base,10,8,17,18,21,11]],
 ['iPhone 4S','iOS 5.0',16,'A1387',[0,1,2,3,28,4,6,7,10,26,8,27,29,17,18,11,21,5]],
 ['iPhone 5','iOS 6.0',16,'A1428',[0,1,2,3,28,6,7,30,10,26,8,27,29,17,18,11,21,5]],
 ['iPhone 6','iOS 8.0',16,'A1549',[0,1,2,3,7,8,6,28,10,26,5,27,29,17,18,31,32,30,11,33,34,35,21]]
]
const selected=new URLSearchParams(globalThis.location?.search).get('model')
const index=Math.max(0,models.findIndex(([name])=>name===selected))
export const [model,version,capacity,serial,layout]=models[index]
export const six=index===6, year=six?2014:2007+index, four=index>=3, ios5=index>=4, five=index===5, curved=index===1||index===2, modern=index>=2
export const screenHeight=five||six?568:480, slots=six?24:five?20:16, ios6=five||six

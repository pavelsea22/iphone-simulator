const base=[0,1,2,3,4,5,6,7]
export const models=[
 ['iPhone','iPhone OS 1.0',8,'A1203',[...base,8,9,10,11]],
 ['iPhone 3G','iPhone OS 2.0',8,'A1241',[...base,8,9,10,11,17,18,16]],
 ['iPhone 3GS','iPhone OS 3.0',16,'A1303',[...base,20,10,8,9,11,17,18,19,16]],
 ['iPhone 4','iOS 4.0',16,'A1332',[...base,10,8,17,18,21,11]],
 ['iPhone 4S','iOS 5.0',16,'A1387',[0,1,2,3,28,4,6,7,10,26,8,27,29,17,18,11,21,5]],
 ['iPhone 5','iOS 6.0',16,'A1428',[0,1,2,3,28,6,7,30,10,26,8,27,29,17,18,11,21,5]],
 ['iPhone 6','iOS 8.0',16,'A1549',[0,1,2,3,7,8,6,28,10,26,5,27,29,17,18,31,32,30,11,33,34,35,21]],
 ['iPhone 7','iOS 10.0',32,'A1660',[0,1,2,3,7,8,6,28,30,10,26,5,29,17,18,31,36,32,11,33,9,35,34,21,38,39]],
 ['iPhone 8','iOS 11.0',64,'A1863',[0,1,2,3,7,8,6,28,30,10,26,5,29,17,18,31,36,32,11,33,9,35,34,37,21,38,39]],
 ['iPhone X','iOS 11.1',64,'A1865',[0,1,2,3,7,8,6,28,30,10,26,5,29,17,18,31,36,32,11,33,9,35,34,37,21,38,39]],
 ['iPhone 11','iOS 13.0',64,'A2111',[33,1,2,3,13,8,6,7,10,26,5,29,31,18,35,28,32,36,30,11,37,38,40,17,34,9,21]]
]
const selected=new URLSearchParams(globalThis.location?.search).get('model')
const index=Math.max(0,models.findIndex(([name])=>name===selected))
export const [model,version,capacity,serial,layout]=models[index]
export const recent=index>=7, seven=index===7, notch=index>=9, eleven=index===10
export const flat=index>=6, year=[2007,2008,2009,2010,2011,2012,2014,2016,2017,2017,2019][index]
export const four=index>=3, ios5=index>=4, five=index===5, curved=index===1||index===2, modern=index>=2
export const screenHeight=notch?648:five||flat?568:480, slots=flat?24:five?20:16, ios6=five||flat
export const topInset=notch?18:0, fullHeight=notch?693:screenHeight
export const dock=eleven?[12,14,0,15]:[12,13,14,15]
export const body=[
 [67.1,138.3,7.1],[67.3,138.4,7.3],[70.9,143.6,7.7],[75.7,150.9,8.3]
][index-7]
export const utilities=recent?[16,19,20]:[16,9,19,20]

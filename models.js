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
// Name, year, shipping iOS, GB, US model, chassis (mm), panel (px)
const devices=[
 ['11 Pro',2019,'13.0',64,'A2160',71.4,144,8.1,1125,2436],
 ['11 Pro Max',2019,'13.0',64,'A2161',77.8,158,8.1,1242,2688],
 ['SE (2nd gen)',2020,'13.4',64,'A2275',67.3,138.4,7.3,750,1334],
 ['12 mini',2020,'14.1',64,'A2176',64.2,131.5,7.4,1080,2340],
 ['12',2020,'14.1',64,'A2172',71.5,146.7,7.4,1170,2532],
 ['12 Pro',2020,'14.1',128,'A2341',71.5,146.7,7.4,1170,2532],
 ['12 Pro Max',2020,'14.1',128,'A2342',78.1,160.8,7.4,1284,2778],
 ['13 mini',2021,'15.0',128,'A2481',64.2,131.5,7.65,1080,2340],
 ['13',2021,'15.0',128,'A2482',71.5,146.7,7.65,1170,2532],
 ['13 Pro',2021,'15.0',128,'A2483',71.5,146.7,7.65,1170,2532],
 ['13 Pro Max',2021,'15.0',128,'A2484',78.1,160.8,7.65,1284,2778],
 ['SE (3rd gen)',2022,'15.4',64,'A2595',67.3,138.4,7.3,750,1334],
 ['14',2022,'16.0',128,'A2649',71.5,146.7,7.8,1170,2532],
 ['14 Pro',2022,'16.0',128,'A2650',71.5,147.5,7.85,1179,2556],
 ['14 Pro Max',2022,'16.0',128,'A2651',77.6,160.7,7.85,1290,2796],
 ['15',2023,'17.0',128,'A2846',71.6,147.6,7.8,1179,2556],
 ['15 Pro',2023,'17.0',128,'A2848',70.6,146.6,8.25,1179,2556],
 ['15 Pro Max',2023,'17.0',256,'A2849',76.7,159.9,8.25,1290,2796],
 ['16',2024,'18.0',128,'A3081',71.6,147.6,7.8,1179,2556],
 ['16 Pro',2024,'18.0',128,'A3083',71.5,149.6,8.25,1206,2622],
 ['16 Pro Max',2024,'18.0',256,'A3084',77.6,163,8.25,1320,2868],
 ['16e',2025,'18.3',128,'A3212',71.5,146.7,7.8,1170,2532],
 ['17',2025,'26.0',256,'A3258',71.5,149.6,7.95,1206,2622],
 ['17 Pro',2025,'26.0',256,'A3256',71.9,150,8.75,1206,2622],
 ['17 Pro Max',2025,'26.0',256,'A3257',78,163.4,8.75,1320,2868],
 ['17e',2026,'26.3',256,'A3575',71.5,146.7,7.8,1170,2532],
 // The unreleased base 18 uses the 17 chassis as a concept.
 ['18',2026,'27.0',256,'Concept',71.5,149.6,7.95,1206,2622],
 ['18 Pro',2026,'27.0',256,'A3472',71.9,150,8.75,1206,2622],
 ['18 Pro Max',2026,'27.0',256,'A3473',78,163.4,8.75,1320,2868],
 ['Duo',2026,'27.0',256,'A3447',84.1,117.8,11.3,1398,2034]
]
const firstDevice=models.length
const widgetLayout=[33,1,2,3,13,10,26,8,29,28,35,18,6,32,30,11,7,38,40,36,31,5,37,17,34,9,21]
for(const [name,date,os,gb,num] of devices)
 models.push(['iPhone '+name,'iOS '+os,gb,num,parseFloat(os)>=14?widgetLayout:models[10][4]])
models.push(['iPhone 5c','iOS 7.0',16,'A1532',[0,1,2,3,7,8,6,28,10,26,5,27,29,17,18,30,11,21]])
const selected=new URLSearchParams(globalThis.location?.search).get('model')
const index=Math.max(0,models.findIndex(([name])=>name===selected))
export const [model,version,capacity,serial,layout]=models[index]
export const fiveC=model==='iPhone 5c'
const device=fiveC?undefined:devices[index-firstDevice]
export const duo=model==='iPhone Duo'
export const panel=device?.slice(8),gen=duo?18:parseInt(model.slice(7))||0
export const se=model.includes(' SE'),pro=model.includes(' Pro'),mini=model.endsWith(' mini'),single=/^iPhone 1[67]e$/.test(model)
export const island=gen===14&&pro||gen>=15&&!single, actionButton=!duo&&(gen===15&&pro||gen>=16), capture=gen>=16&&!single
export const iosMajor=parseInt(version.slice(4))||0, widgets=iosMajor>=14
export const recent=!fiveC&&index>=7, seven=index===7, notch=!fiveC&&index>=9&&!se, eleven=!fiveC&&index>=10
export const flat=!fiveC&&index>=6, year=fiveC?2013:device?.[1]??[2007,2008,2009,2010,2011,2012,2014,2016,2017,2017,2019][index]
// The 2020 SE predates the 5G iPhone 12 family.
export const cellular=gen>=12||se&&year>=2022?'5G':year>=2012?'LTE':year===2007?'E':'3G'
export const four=index>=3, ios5=index>=4, five=index===5||fiveC, curved=index===1||index===2, modern=index>=2
export const screenHeight=notch?648:five||flat?568:480, slots=flat?24:five?20:16, ios6=five||flat
export const topInset=notch?18:0, fullHeight=notch?693:screenHeight
export const dock=eleven?[12,14,0,15]:[12,13,14,15]
export const body=fiveC?[59.2,124.4,8.97]:device?.slice(5,8)??[
 [67.1,138.3,7.1],[67.3,138.4,7.3],[70.9,143.6,7.7],[75.7,150.9,8.3]
][index-7]
export const utilities=recent?[16,19,20]:[16,9,19,20]

models.splice(6,0,models.pop())

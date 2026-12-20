import {h} from 'vue'
import {spans} from './graph.js'
const box=(c,k)=>h('div',{class:c},k),b=k=>h('b',k),s=k=>h('span',k)
const line=(l,r,c='')=>box('itemRow '+c,[s(l),b(r)])
const title=(t,r)=>box('xTitle',[b(t),s(r)])
const fmt=n=>Math.round(n).toLocaleString('ru-RU')+' ₸'
const labels=['апр','май','июн','июл','авг']
const sums=[1200,1550,2100,2350,1750,3250]
const series=labels.map((_,m)=>{
 const count=[30,31,30,31,31][m],end=sums[m+1]
 let v=sums[m]
 const events=[{3:1200,6:-450,10:-200,18:900,24:-1100},{4:1550,10:-900,13:200,20:-300},{15:3200,16:-900,17:-2400,18:350},{3:800,6:-900,12:1100,15:-1800,23:200},{2:700,5:-420,8:1500,13:-980,21:1300,25:-600}][m]
 return Array.from({length:count},(_,i)=>{
   const start=v,change=events[i+1]||0
   v+=change
   return {start,end:v,income:Math.max(0,change),expense:Math.max(0,-change)}
 })
})
export function months(p){
 const first=2-Math.min(2,p),last=2+Math.max(0,p-2),data=series.slice(first,last+1).flat()
 const [up,down]=spans({value:data},{value:data.map(x=>x.start)},{value:data.map(x=>x.end)})
 const w=420/data.length
 const rect=(x,y,width,height,fill)=>h('rect',{x,y,width,height,fill})
 const plot=data.map((r,i)=>{
   const [lo,hi]=r.income?up.value[i]:down.value[i],x=i*w
   return h('g',[rect(x,215-Math.min(r.start,r.end)/27,w*.92,Math.min(r.start,r.end)/27,'#50555d'),rect(x,215-hi/27,w*.94,Math.max(0,(hi-lo)/27),r.income?'#32c76e':'#ff766c')])
 })
 const ticks=[0,1,2,3,4,5].map(k=>h('span',{style:{position:'absolute',bottom:(k*100/5.805)+'%',left:0}},k+' млн'))
 const range=labels.slice(first,last+1)
 return [box('plotTop',[box('',[s('Текущий баланс'),b('2 100 000 ₸')]),box('',[s('Будущий баланс'),b(fmt(sums[last+1]*1000))])]),
 box('graphic',[box('axis12',ticks),h('svg',{key:p,viewBox:'0 0 420 215',preserveAspectRatio:'none',role:'img','aria-label':'Остаток по дням за '+range.join(', ')},plot)]),
 box('monthNav',[box('gPast','←'),...range.map(t=>box(t==='июн'?'today12':'',t)),box('gNext','→')])]
}
export function invoice(p,text){
 return [title('ChatGPT','INDEX12 · MCP'),box('aiFlow',[
 box('ask12',text||'Сообщение помощнику…'),
 p?box('parsed12',[b('ТОО «Арендатор»'),line('Аренда склада','Июнь 2026'),line('Итого','3 200 000 ₸'),p===1?box('confirm12','Создать счёт в 1С'):box('todo12',[b('Счёт покупателю создан'),box('','1С · № 42 от 15 июня')])]):null])]
}
export function agenda(p){
 const days=Array.from({length:30},(_,i)=>box(i===18?'calendarMark':'',String(i+1)))
 return [title('Календарь','Июнь 2026'),box('gridMonth',[...['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(b),...days]),
 p?box('dayTask',[b('19 июня · 10:00'),box('','Запросить акт и ЭСФ · Склад'),box('calAlert',p>=2?'Напоминание за 30 минут':'Напоминание')]):null,
 p>=2?box('dayVoice',p===2?'«Что у меня на сегодня?»':'В 10:00 запросить документы у ТОО «Мастер».'):null]
}
const rows=[['16.06','Тепло','−900 000'],['17.06','Аренда','+3 200 000'],['17.06','Ремонт','−2 400 000'],['18.06','Охрана','−450 000'],['18.06','Аренда','+800 000']]
export function ledger(p){
 return [box('xTitle',[b('Журнал'),box('jMenu','Меню ⌄')]),box('jDate',p?'15.06.2026 — 18.06.2026':'Период ⌄'),
 ...[ ['Дата','Категория','Сумма, ₸'],...rows].map(([a,c,d],i)=>box('entryRow',[s(a),s(c),box(!i?'':d.startsWith('+')?'pos12':'debit12',d)])),
 p===2?box('menuJournal',[box('jCsv','CSV'),box('','Копировать')]):null,
 p===3?box('bound12','↓   operations_2026-06-18.csv'):null]
}
export function receipt(p){
 return [title('Генератор квитанций','×'),
 p<2?box('selectBill',[line('Мои компании','ТОО «Склад»'),line('Контрагент',p?'ТОО «Арендатор»':'Выберите клиента','rClient'),p?line('17.06 · Аренда','+3 200 000 ₸','rPay'):null]):box('slip12',[
 b('ТОО «Склад»'),box('paid12','ОПЛАЧЕНО'),box('sumSlip','3 200 000 ₸'),s('17 июня 2026'),line('Квитанция','№ 18'),line('Плательщик','ТОО «Арендатор»'),line('Назначение','Аренда за июнь')]),
 p>=2?box('rPdf',p===2?'Скачать PDF (Чек)':'↓   Квитанция № 18.pdf'):null]
}
export function appearance(p){
 return [box('walletDemo '+(p===1?'nightMode':''),[title('Оформление','Тема'),
 box('modes12',[box('themeDay','Светлая'),box('themeNight','Тёмная')]),
 title('Редактор кошельков','+'),
 box('walletDemoRow',[s('Кошелёк'),s('Начальный, ₸'),s('Текущий, ₸')]),
 box('walletDemoRow',[s('Счёт'),b('1 750 000'),b('2 100 000')]),
 box('walletDemoRow',[s('Касса'),b('120 000'),b('150 000')])])]
}

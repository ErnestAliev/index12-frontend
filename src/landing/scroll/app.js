import {createApp,h,computed,ref,nextTick} from 'vue'
import MobileTotals from './MobileHeaderTotals.js'
import Day from './DayColumn.js'
import Mobile from './MobileDayColumn.js'
import Total from './HeaderTotalCard.js'
import {ops} from './state.js'
import {spans} from './graph.js'
import {lessons} from './lessons.js'
const $=k=>document.getElementById(k),days=[15,16,17,18],money=n=>Math.abs(n).toLocaleString('ru-RU')+' ₸',selected=ref(''),initial=ops.map(x=>[x.date,x.cellIndex])
const mq=matchMedia('(max-width:700px)'),mobile=ref(mq.matches)
let timer=0,topic=ref(0)
function move(id,d,cell=0){
let op=ops.find(x=>x._id===id)
if(!op||!days.includes(d))return
let used=ops.filter(x=>x!==op&&x.date===d).map(x=>x.cellIndex)
op.cellIndex=cell<5&&!used.includes(cell)?cell:[0,1,2,3,4].find(c=>!used.includes(c))
op.date=d;selected.value=''
}
const rows=computed(()=>{let b=2100000;return days.map(d=>{let start=b,inc=0,out=0;ops.filter(o=>o.date===d).forEach(o=>o.amount>0?inc+=o.amount:out-=o.amount);b+=inc-out;return {d,inc,out,b,start,income:inc,expense:out}})})
const [inBars,outBars]=spans(rows,computed(()=>rows.value.map(r=>r.start)),computed(()=>rows.value.map(r=>r.b)))
function stop(){clearTimeout(timer);$('ghost')?.remove();$('play').disabled=false}
function reset(){stop();ops.forEach((o,i)=>{[o.date,o.cellIndex]=initial[i]});selected.value='';guide()}
const date=d=>new Date(2026,5,d,12)
function guide(){
if(topic.value)return
let n=ops[0].date!==17?0:ops[2].date!==17?1:2
$('step').textContent=['01 / 03 · Перенос аренды','02 / 03 · Перенос расхода','03 / 03 · Новый план'][n]
$('instruction').textContent=selected.value?'Выберите день для переноса операции':[(mobile.value?'Удерживайте сумму и сдвиньте':'Перетащите')+' аренду на 17 июня.','Сдвиньте ремонт на 17 июня, после поступления аренды.','Посмотрите, сколько останется 16 июня.'][n]
$('play').textContent=['Показать перенос →','Перенести ремонт →','Повторить ↻'][n]
let min=rows.value.reduce((a,b)=>b.b<a.b?b:a)
$('report').textContent=min.b<0?'По этому плану '+min.d+' июня не хватит '+money(min.b)+'.':n===2?'После переноса 16 июня останется '+money(rows.value[1].b)+'. Оплату ремонта запланировали на 17 июня, после поступления аренды.':'На конец 16 июня по плану останется '+money(rows.value[1].b)+'.'
$('report').className=min.b<0?'neg':''
$('play').onclick=async()=>{
if(n===2)return reset()
let op=ops[n?2:0],d=17
stop();selected.value='';await nextTick()
let src=document.querySelector('#real .hour-cell[data-date-key="'+op.date+'"][data-cell-index="'+op.cellIndex+'"]'),source=src?.querySelector('.operation-chip,.op-chip')
let slot=[op.cellIndex,0,1,2,3,4].find(k=>!ops.some(x=>x.date===d&&x.cellIndex===k))
let dest=document.querySelector('#real .hour-cell[data-date-key="17"][data-cell-index="'+slot+'"]')
if(!source||!dest||!source.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return move(op._id,d,slot)
let a=source.getBoundingClientRect(),b=dest.getBoundingClientRect(),c=src.getBoundingClientRect()
let origin=$('real').getBoundingClientRect();let ghost=source.cloneNode(true);ghost.id='ghost';ghost.removeAttribute('data-operation-id');ghost.style.cssText='position:absolute;pointer-events:none;z-index:1000;left:'+(a.left-origin.left)+'px;top:'+(a.top-origin.top)+'px;width:'+a.width+'px;height:'+a.height+'px;box-shadow:0 5px 20px #0006;';$('real').append(ghost)
let hold=mobile.value?350:100
ghost.animate([{transform:'scale(1)'},{transform:'scale(1.06)',offset:hold/(hold+475)},{transform:'translate('+(b.left-c.left)+'px,'+(b.top-c.top)+'px)'}],{duration:hold+475,fill:'forwards',easing:'ease-in-out'})
$('play').disabled=true
timer=setTimeout(()=>{stop();move(op._id,d,slot)},hold+480)
}
}
const summary=(future)=>h(Total,{title:future?'Всего на кошельках\nс учетом будущих':'Всего на кошельках\nна текущий момент',widgetKey:future?'futureTotal':'currentTotal',widgetIndex:future?1:0,totalBalance:future?rows.value[3].b:2100000,subtitlePrefix:future?'Будет на 1 кошельке':'Сейчас на 1 кошельке',subtitleDate:future?'до 18.06.26':'до 14.06.26'})
const bar=(ab,color)=>h('i',{style:{height:(ab[1]-ab[0])/60000+'px',bottom:ab[0]/60000+'px',backgroundColor:color}})
createApp({render(){
guide()
return [mobile.value?h(MobileTotals):h('div',{class:'sum'},[summary(false),h('div',{class:'wallet'},[h('b','Кошельки'),h('div','Расчётный счёт'),h('strong','₸ 2 100 000　>　2 350 000')]),summary(true)]),
h('div',{class:'scroll'},[h('div',{class:'wide'},[h('div',{class:'cols'},days.map(d=>h(mobile.value?Mobile:Day,{key:d,date:date(d),dateKey:String(d),'data-date-key':d,columnCount:7,selectedOperationIds:selected.value?[selected.value]:[],onEditOperation:o=>{stop();selected.value=selected.value===o._id?'':o._id},onClick:e=>{if(selected.value){stop();move(selected.value,d)}},onShowMenu:()=>{if(selected.value)move(selected.value,d)},onDropOperation:e=>{stop();move(e.operation._id,+e.toDateKey,e.toCellIndex)}}))),
h('div',{class:'cols'},rows.value.map(({d,inc,out,b,start},i)=>h('div',{class:'foot'},[h('div',{class:'bars'},[bar([0,Math.max(0,Math.min(start,b))],'#393e45'),bar(inBars.value[i],'#34c759'),bar(outBars.value[i],'#ff776d')]),h('div',{class:'values'},[date(d).toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'}),h('div',{class:'inc'},'₸ '+inc.toLocaleString('ru-RU')),h('div',{class:'out'},'₸ '+out.toLocaleString('ru-RU')),h('b',{class:b<0?'out':''},'₸ '+b.toLocaleString('ru-RU'))])])))
])])]
}}).mount('#real')
lessons({topic,mobile,reset,stop,mq})
let drag
const clearDrag=()=>{document.querySelector('.aim')?.classList.remove('aim');drag?.clone?.remove();drag=null}
const hit=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.day-column')
$('real').addEventListener('pointerdown',e=>{
let chip=e.target.closest('.operation-chip')
if(!chip||e.button!==0)return
e.preventDefault();stop();clearDrag()
drag={chip,id:chip.dataset.operationId,x:e.clientX,y:e.clientY}
})
document.addEventListener('dragstart',e=>{if(drag)e.preventDefault()})
document.addEventListener('pointercancel',clearDrag)
document.addEventListener('pointermove',e=>{
if(!drag)return
if(!drag.clone&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){
let el=drag.chip.cloneNode(true);el.removeAttribute('data-operation-id')
el.style.cssText='position:fixed;z-index:100;pointer-events:none;transform:translate(-50%,-50%);box-shadow:0 4px 10px #0005'
$('real').append(el);drag.clone=el
}
if(drag.clone){
drag.clone.style.left=e.clientX+'px';drag.clone.style.top=e.clientY+'px'
document.querySelector('.aim')?.classList.remove('aim');hit(e)?.classList.add('aim')
}
})
document.addEventListener('pointerup',e=>{
if(drag?.clone&&hit(e)){move(drag.id,+hit(e).dataset.dateKey);document.addEventListener('click',ev=>ev.stopPropagation(),{once:true,capture:true,signal:AbortSignal.timeout(100)})}
clearDrag()
})

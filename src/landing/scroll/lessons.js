import {createApp,ref,h,nextTick} from 'vue'
import FileTiles from './FileTiles.js'
import Attachment from './Attachment.js'
import Wallets from './TeamWalletBalances.js'
import Icon from './UiIcon.js'
import Menu from './CellContextMenu.js'
import Day from './DayColumn.js'
import Mobile from './MobileDayColumn.js'
import Income from './IncomePopup.js'
import Expense from './ExpensePopup.js'
import Transfer from './TransferPopup.js'
import {sample} from './state.js'
const $=id=>document.getElementById(id)
const lessonsData=[
['Операции','Как внести доход, расход или перевод?','Нажмите на свободную ячейку нужного дня. Выберите тип операции, заполните форму и сохраните.','Арендатор перечислил деньги на счёт.','Оплатили ремонт ворот на складе.','Перевели деньги со счёта в кассу.'],
['Рабочий чат','Как обсудить смету и сохранить счёт вместе с перепиской?','Смета в WhatsApp, уточнения в Telegram, а счёт пришёл на почту. В INDEX12 команда может обсудить работы и приложить счёт прямо к задаче по объекту.','Откройте задачу по ремонту ворот.','Уточните, включён ли монтаж.','Ответ и счёт сохранятся в обсуждении.'],
['Файлы','Счёт нашли. Как вспомнить, за что платили?','Откройте «Файлы» и нажмите на значок чата под PDF. Вы увидите, кто прислал счёт и что вы согласовали. Значок папки рядом с вложением ведёт обратно.','В меню чата выберите «Файлы».','Нажмите значок чата под счётом.','Вернитесь к обсуждению и проверьте условия.'],
['Контрагенты · 1С','Как получить реквизиты подрядчика?','Если у вас подключена 1С, свяжите контрагента в INDEX12 с записью из справочника. Реквизиты будут под рукой при подготовке следующего платежа.','Найдите подрядчика по названию.','Нажмите «Связать с 1С».','Проверьте запись и загрузите реквизиты.'],
['Кошельки','Сколько денег останется после всех оплат?','Укажите остатки и ведите платежи в INDEX12. В разделе «Операции» можно сверить текущие суммы с прогнозом. Подключать банк не требуется.','Откройте «Операции» в меню чата.','Выберите «Кошельки».','Включите прогноз по будущим платежам.'],
['INDEX12 и ChatGPT','Как узнать остатки, не открывая INDEX12?','Подключите INDEX12 к ChatGPT через MCP. Спросите об остатках по счетам, ближайших платежах или задачах сотрудников. Ответ зависит от ваших прав и внесённых данных.','Задайте вопрос в подключённом чате.','Укажите нужную дату.','Сравните остаток сегодня и прогноз.']]
const el=(c,k)=>h('div',{class:c},k),ic=name=>h(Icon,{name}),txt=x=>h('span',x)
const top=(...args)=>el('top12',args.map(v=>typeof v==='string'?txt(v):v)),line=(a,b)=>el('line12',[txt(a),h('strong',b)])
const bubble=(k,own=false)=>el('team-message'+(own?' self':''),el('team-bubble',k))
const bill={fileId:'bill',name:'Счёт № 18 · Ворота.pdf',type:'pdf',uploadedBy:{name:'Инженер'},projects:[{name:'Склад'}],createdAt:'2026-06-16',tags:[],sources:[{kind:'task'}]}
const group={files:[bill,{...bill,fileId:'act',name:'Акт № 17 · Склад.pdf'}]}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const types=['income','expense','transfer'],money=[3200000,-320000,150000],colors=['Аренда','Ремонт','Перевод']
export function lessons({mobile,reset,stop,mq}){
let timers=[],touched=false
function halt(){timers.forEach(clearTimeout);timers=[]}
function calendar(){
halt();reset();touched=false
timers.push(setTimeout(()=>$('play').click(),920),setTimeout(()=>$('play').click(),3400))
}
$('reset').onclick=()=>{touched=true;halt();reset()}
$('demo').addEventListener('pointerdown',()=>{touched=true;halt();stop()})
const ready=e=>e.isIntersecting&&e.intersectionRect.height>=.65*Math.min(e.boundingClientRect.height,innerHeight)
const thresholds=Array.from({length:21},(_,i)=>i/20)
const io=new IntersectionObserver(([e])=>{if(ready(e)&&!touched&&!reduced.matches){calendar();touched=true}if(!e.isIntersecting&&timers.length){halt();stop();touched=false}},{threshold:thresholds})
io.observe($('demoCalc'))
mq.addEventListener('change',()=>{mobile.value=mq.matches;halt();reset()})
lessonsData.forEach(([label,title,desc,...steps],index)=>{
let host=document.createElement('section');host.className='w film';host.id=['operations','team','files','parties','balances','mcp'][index];$('films').append(host)
const phase=ref(0),part=ref(0),input=ref(''),done=ref(false),paused=ref(false),running=ref(false),point=ref(null),progress=ref(0),seen=ref(false)
let serial=0,visible=false
function haltFilm(){serial++;paused.value=false;running.value=false;point.value=null}
function clear(){haltFilm();phase.value=0;part.value=0;progress.value=0;done.value=false;input.value='';if(!index)sample.splice(0)}
function go(p){haltFilm();phase.value=p;done.value=true}
const head=(name)=>top('Управляющий',el('headmode',[name,ic('chevron-down')]),ic('close'))
function navigation(){return [head('Чат'),el('menu12',['Чат','Задачи','Операции','Файлы','Обновления','Доступы и роли'].map((s,i)=>el('navitem '+(s===(index===2?'Файлы':'Операции')?'aim12':''),[i===0?ic('check'):el('emptyicon'),s])))]}
function task(p){
return [top(ic('back'),ic('more')),el('tasktitle',[el('taskstate','Новая ✓'),el('taskowner','От: Управляющий　/　Кому: Инженер'),h('b','Склад · Ремонт ворот')]),el('thread',[bubble([h('small','Инженер'),el('','Подрядчик готов начать в четверг.')]),p>=2?bubble('Монтаж входит в 320 000 ₸?',true):null,p>=3?bubble([h('small','Инженер'),el('','Да, монтаж и материалы входят в сумму.'),h(Attachment,{m:{attachments:[bill]},onBack:()=>go(2)})]):null]),el('compose',[ic('attach'),txt(p===1?input.value||'Сообщение':'Сообщение'),ic('send')])]
}
function scene(){
let p=phase.value,t=part.value
if(!index){
if(p===2)return [h([Income,Expense,Transfer][t],{key:t,demo:types[t],progress:progress.value})]
return [el('mini12',[15,16,17].map(d=>h(mobile.value?Mobile:Day,{key:d,date:new Date(2026,5,d),dateKey:'show'+d,columnCount:7}))),p===1?h(Menu,{class:'pick12'}):null]
}
if(index===1)return !p?[head('Чат'),el('thread',[el('day12','16 июня'),el('tasktitle aim12',[h('b','Склад: Ремонт ворот'),el('','Инженер: Подрядчик готов начать в четверг.'),el('taskowner','От: Управляющий　/　Кому: Инженер')])]),el('compose',[ic('attach'),txt('Сообщение сотрудникам'),ic('send')])]:task(p)
if(index===2){
if(!p)return navigation()
if(p===3)return task(3)
return [head('Файлы'),el('fsearch',[txt(input.value?'1 / 2':'2'),el('query12',input.value||'Поиск файлов'),ic('attach'),ic('refresh')]),el('tools12',[txt('1С'),...['people','folder','people','file','filter','grid','list'].map(ic)]),el('day12','16 июня 2026 г.'),h(FileTiles,{group:input.value.length>=4?{files:[bill]}:group,selectedId:'',onJump:()=>go(3)})]
}
if(index===3)return [top(p<2?'Редактор контрагентов':'Карточка контрагента',ic('close')),p<2?el('vendorclip',[
el('vendorgrid',[el('query12',input.value||'Название'),txt('Проект　⌄'),txt('Категория　⌄'),txt('ИИН/БИН'),txt('1С'),txt('Номер договора')]),
...['ТОО «Мастер»',...(!input.value?['ТОО «Поставка»']:[])].map(name=>el('vendorgrid',[txt(name),txt('Проекты (1)'),txt('Категории (1)'),txt('Реквизиты'),el('sync12',[ic('refresh'),'Связать с 1С']),txt('Номер договора')]))]):p===2?el('form12',[line('Контрагенты 1С','1 запись'),el('query12','ТОО «Мастер»　⌄'),el('sync12','Связать и загрузить')]):el('form12',[line('Название','ТОО «Мастер»'),line('БИН','••••••••1234'),line('Счёт','KZ•• •••• 9070')])]
if(index===4)return !p?navigation():[top('Операции',el('sync12',[ic('wallet'),'Кошельки',ic(p>1?'chevron-up':'chevron-down')])),p>1?h(Wallets,{key:'bal'}):null]
return [top('INDEX12 · MCP',ic('chat')),el('thread',[p>=2?bubble('Сколько на счёте сейчас и сколько останется к 18 июня?',true):null,p===3?el('form12',[line('14 июня · сейчас','2 100 000 ₸'),line('18 июня · по плану','2 350 000 ₸')]):null]),el('compose',[txt(p<2?input.value||'Задайте вопрос':'Задайте вопрос'),ic('send')])]
}
const render=()=>h('div',{class:'filmGrid'},[el('copy12',[el('kicker',label),h('h2',title),h('p',desc),h('ol',steps.map((s,i)=>h('li',{class:i===(index?Math.max(0,phase.value-1):part.value)?'current12':''},s))),h('button',{class:'link replay12',onClick:()=>running.value?(paused.value=!paused.value):play()},paused.value?'▶　Продолжить':running.value?'Ⅱ　Пауза':done.value?'↻　Повторить':'▶　Смотреть')]),el('screenBox',[h('div',{class:'scene12 lesson-screen '+(mobile.value?'phone12 ':'')+'film'+index},[h('div',{class:'panel12 team-pane '+(!index&&phase.value===2?'formMode':'')},scene()),point.value?h('i',{key:point.value.key,class:'pointer12',style:{left:point.value.x+'px',top:point.value.y+'px'}}):null]),el('caption12',index===5?'Пример ответа на учебных данных':index===2?'Значок папки рядом с PDF возвращает к файлам.':'Демонстрация · учебные данные')])])
createApp({render}).mount(host)
let n=0
async function play(){
clear();seen.value=true;running.value=true
let id=serial
const wait=async ms=>{while(ms>0||paused.value){let t=Math.min(ms||60,60);await new Promise(r=>setTimeout(r,t));if(id!==serial)throw 'cancel';if(!paused.value)ms-=t}}
async function aim(sel){
await nextTick();let e=host.querySelector(sel),box=host.querySelector('.lesson-screen').getBoundingClientRect()
if(!e)return
let r=e.getBoundingClientRect();point.value={key:++n,x:r.x-box.x+r.width*.55,y:r.y-box.y+r.height*.55}
await wait(650);point.value=null
}
const type=async t=>{for(let ch of t){input.value+=ch;await wait(28)}}
try{
await wait(370)
if(!index){
for(let j=0;j<3;j++){
part.value=j;phase.value=0;progress.value=0
await aim('.mini12 [data-date-key="show16"][data-cell-index="'+j+'"]')
phase.value=1;await wait(320);await aim('.btn-'+types[j]);phase.value=2;await wait(480)
for(let t=1;t<=4;t++){progress.value=t;await wait(370)}
await aim('.btn-submit');sample.push({_id:'ex'+j,key:'show16',cellIndex:j,amount:money[j],type:types[j],accountId:'a',categoryId:{name:colors[j]},fromAccountId:'a',toAccountId:'b',fromAccountName:'Счёт',toAccountName:'Касса'})
phase.value=3;await wait(1100)
}
}else if(index===1){
await aim('.tasktitle');phase.value=1;await wait(300);await type('Монтаж входит в 320 000 ₸?');await aim('.compose svg:last-child');phase.value=2;await wait(850);phase.value=3
}else if(index===2){
await aim('.aim12');phase.value=1;await wait(550);await aim('.query12');await type('счёт');phase.value=2;await wait(440);await aim('.file-source-button');phase.value=3;await wait(1300);await aim('.team-attachment-library');phase.value=2;await wait(1100);await aim('.file-source-button');phase.value=3
}else if(index===3){
await aim('.query12');await type('Мастер');phase.value=1;await nextTick()
const v=host.querySelector('.vendorclip'),btn=v.querySelector('.sync12')
v.scrollTo({left:Math.max(0,btn.getBoundingClientRect().right-v.getBoundingClientRect().right+16),behavior:'smooth'})
await wait(650);await aim('.sync12');phase.value=2;await wait(550);await aim('.sync12');phase.value=3
}else if(index===4){
await aim('.aim12');phase.value=1;await wait(640);await aim('.sync12');phase.value=2;await wait(680);await aim('[title="Прогноз"]');let b=host.querySelector('[title="Прогноз"]');if(b?.getAttribute('aria-pressed')==='false')b.click();phase.value=3
}else{
await type('Сколько на счёте сейчас');phase.value=1;await type(' и сколько останется к 18 июня?');await aim('.compose svg');phase.value=2;await wait(850);phase.value=3
}
done.value=true;running.value=false
}catch(e){if(e!=='cancel')throw e}
}
const observer=new IntersectionObserver(([e])=>{
visible=ready(e)
if(visible&&!seen.value&&!reduced.matches)play()
if(!e.isIntersecting&&running.value){haltFilm();seen.value=false}
},{threshold:thresholds})
observer.observe(host.querySelector('.lesson-screen'))
})
}

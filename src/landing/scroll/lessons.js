import Approval from './Approval.js'
import {createApp,ref,h,nextTick} from 'vue'
import FileTiles from './FileTiles.js'
import Attachment from './Attachment.js'
import Wallets from './TeamWalletBalances.js'
import Icon from './UiIcon.js'
import {months,agenda,ledger,receipt,appearance,invoice} from './more.js'
const $=id=>document.getElementById(id)
const lessonsData=[
['Счёт покупателю · MCP','Выставляю счёт одной фразой','Указываю арендатора, сумму и период. Помощник находит реквизиты и по моему подтверждению создаёт счёт в 1С.'],
['Рабочий чат','Удобная замена WhatsApp и Telegram','Раньше я собирал сообщения по разным чатам. Теперь здесь ставлю задачи, проверяю работу и согласую расходы. Каждый видит только то, к чему я дал доступ.'],
['Файлы','От счёта до переписки — один клик','Раньше я искал счета на компьютере и Google Диске. Теперь нахожу файл по названию и сразу открываю задачу, где мы его обсуждали.'],
['Редактор контрагентов','Два названия — один подрядчик','У меня он записан как «Ворота», в 1С — ТОО «Мастер». Связываю карточки один раз, и помощник знает, кому готовить платёжку.'],
['Кошельки','Сколько останется на счетах к концу периода?','Сейчас на счёте 2,1 млн ₸. К 18 июня с учётом аренды и расходов останется 2,35 млн ₸. Сразу вижу, хватит ли на покупку.'],
['Счёт поставщика · MCP','Счёт из WhatsApp превращаю в платёжку','Вставляю счёт в INDEX12. Прошу ChatGPT через MCP подготовить исходящее платёжное поручение в 1С. Саму 1С не открываю.'],
['Графики','Вижу, когда остаток растёт, а когда падает','Добавляю месяцы назад и вперёд. На одном графике вижу прошлые платежи и прогноз по плану. Отчёт собирается сам.'],
['Календарь задач','Не держу сроки в голове','После оформления счёта помощник ставит задачу запросить акт. Календарь напоминает о сроке. Утром спрашиваю голосом, что у меня на сегодня.'],
['Журнал операций','Нужна таблица? Выгружаю её за нужные даты','Выбираю период и скачиваю операции в CSV. Файл открывается в Excel и Google Sheets.'],
['Генератор квитанций','Деньги пришли — отправляю квитанцию','Выбираю поступление и скачиваю PDF для арендатора. Это подтверждение оплаты, не фискальный чек.'],
['Оформление и кошельки','На каждом устройстве — своя тема','На ноутбуке выбираю светлую тему, на телефоне — тёмную. В редакторе кошельков вижу начальный и текущий остаток по каждому счёту.']]
const el=(c,k)=>h('div',{class:c},k),ic=name=>h(Icon,{name}),txt=x=>h('span',x)
const top=(...args)=>el('top12',args.map(v=>typeof v==='string'?txt(v):v)),line=(a,b)=>el('line12',[txt(a),h('strong',b)])
const bubble=(k,own=false)=>el('team-message'+(own?' self':''),el('team-bubble',k))
const bill={fileId:'bill',name:'Счёт № 18 · Ворота.pdf',type:'pdf',uploadedBy:{name:'Инженер'},projects:[{name:'Склад'}],createdAt:'2026-06-16',tags:[],sources:[{kind:'task'}]}
const group={files:[bill,{...bill,fileId:'act',name:'Акт № 17 · Склад.pdf'}]}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

export function lessons({mobile,reset,stop,mq,advance}){
const films=[]
let active=null,settle=0,manual=0,manualFilm=null
function register(node,play,cancel){
  const film={node,play,cancel}
  films.push(film)
  return film
}
function focusFilm(){
  if(document.hidden)return null
  const vh=window.visualViewport?.height||innerHeight
  let candidate=null,nearest=Infinity
  for(const film of films){
    const {top,bottom,height}=film.node.getBoundingClientRect()
    const visible=Math.min(vh,bottom)-Math.max(0,top)
    const distance=Math.abs((top+bottom-vh)/2)
    if(height>0&&visible>=.86*Math.min(vh,height)&&distance<nearest){
      candidate=film;nearest=distance
    }
  }
  return candidate
}
function deactivate(){
  active?.cancel()
  active=null
}
function settleView(){
  clearTimeout(settle)
  const next=focusFilm()
  if(active&&active!==next)deactivate()
  if(manualFilm&&manualFilm!==next){clearTimeout(manual);manualFilm=null}
  if(!next||active||reduced.matches||manualFilm)return
  settle=setTimeout(()=>{
    if(focusFilm()!==next||manualFilm||active||reduced.matches)return
    active=next
    active.play()
  },380)
}
function interact(film){
  clearTimeout(settle);clearTimeout(manual)
  deactivate()
  manualFilm=film
  manual=setTimeout(()=>{manualFilm=null;settleView()},8500)
}
let clock=[]
function halt(){clock.forEach(clearTimeout);clock=[];stop()}
function calendar(){
  halt();reset()
  clock=[setTimeout(()=>advance(0),1550),setTimeout(()=>advance(1),5350),
         setTimeout(()=>{if(active===cal)calendar()},10600)]
}
const cal=register($('demoCalc'),calendar,halt)
$('real').addEventListener('pointerdown',e=>{if(e.target.closest('.hour-cell, .operation-chip, .op-chip'))interact(cal)})
mq.addEventListener('change',()=>{deactivate();mobile.value=mq.matches;reset();nextTick(settleView)})
lessonsData.forEach(([label,title,desc],index)=>{
let host=document.createElement('section');host.className='w film';host.id=['invoice','team','files','parties','balances','mcp','graphs','agenda','journal','receipt','appearance'][index];$('films').append(host)
const phase=ref(0),input=ref(''),point=ref(null)
let serial=0,loop=0
function haltFilm(){serial++;clearTimeout(loop);point.value=null}
function clear(){haltFilm();phase.value=0;input.value=''}
function go(p){interact(film);haltFilm();phase.value=p}
const head=(name)=>top('Управляющий',el('headmode',[name,ic('chevron-down')]),ic('close'))
function navigation(){return [head('Чат'),el('menu12',['Чат','Задачи','Операции','Файлы','Обновления','Доступы и роли'].map((s,i)=>el('navitem '+(s===(index===2?'Файлы':'Операции')?'aim12':''),[i===0?ic('check'):el('emptyicon'),s])))]}
function task(p){
return [top(ic('back'),ic('more')),el('tasktitle',[el('taskstate','Новая ✓'),el('taskowner','От: Управляющий　/　Кому: Инженер'),h('b','Склад · Ремонт ворот')]),el('thread',[bubble([h('small','Инженер'),el('','Подрядчик готов начать в четверг.')]),p>=2?bubble('Монтаж входит в 2 400 000 ₸?',true):null,p>=3?bubble([h('small','Инженер'),el('','Да, монтаж и материалы входят в сумму.'),h(Attachment,{m:{attachments:[bill]},onBack:()=>go(2)})]):null]),el('compose',[ic('attach'),txt(p===1?input.value||'Сообщение':'Сообщение'),ic('send')])]
}
function scene(){
let p=phase.value
if(!index)return invoice(p,input.value)
if(index>=6)return [months,agenda,ledger,receipt,appearance][index-6](p)
if(index===1&&p>=3){const state=p===3?'pending':p===4?'approved':'rejected';return [top(ic('back'),'Ремонт ворот',ic('more')),el('thread',[bubble([h('small','Инженер'),'Да, монтаж и материалы входят в 2 400 000 ₸.',h(Attachment,{m:{attachments:[bill]},onBack:()=>{location.hash='files'}})]),h(Approval,{message:{approvalRequest:{state,recipients:[{actorId:'sample',name:'Управляющий',state}]}},onDecision:a=>go(a==='approve'?4:5)})])] }
if(index===1)return !p?[head('Чат'),el('thread',[el('day12','16 июня'),el('tasktitle aim12',[h('b','Склад: Ремонт ворот'),el('','Инженер: Подрядчик готов начать в четверг.'),el('taskowner','От: Управляющий　/　Кому: Инженер')])]),el('compose',[ic('attach'),txt('Сообщение сотрудникам'),ic('send')])]:task(p)
if(index===2){
if(!p)return navigation()
if(p===3)return task(3)
return [head('Файлы'),el('fsearch',[txt(input.value?'1 / 2':'2'),el('query12',input.value||'Поиск файлов'),ic('attach'),ic('refresh')]),el('tools12',[txt('1С'),...['people','folder','people','file','filter','grid','list'].map(ic)]),el('day12','16 июня 2026 г.'),h(FileTiles,{group:input.value.length>=4?{files:[bill]}:group,selectedId:'',onJump:()=>go(3)})]
}
if(index===3){
 return [top('Карточка контрагента',ic('close')),el('form12',[
line('Название','Ворота'),
p===0?el('sync12','Связать с 1С'):p<3?el('form12',[h('b','Контрагенты 1С'),el('query12',input.value||'Название или часть названия'),line('ТОО «Мастер»','⌄'),el('sync12','Связать и загрузить')]):el('form12',[el('bound12','1С · ТОО «Мастер»'),line('БИН','••••••••1234'),line('Счёт','KZ•• •••• 9070'),el('sync12','Загрузить из 1С')])])]
}
if(index===4)return !p?navigation():[top('Операции',el('sync12',[ic('wallet'),'Кошельки',ic(p>1?'chevron-up':'chevron-down')])),p>1?h(Wallets,{key:'bal'}):null]
return [top('ChatGPT',txt('INDEX12 · MCP')),el('aiFlow',[
el('invoice12',[el('stamp12','PDF'),el('',[h('b','Счёт № 18'),el('','Из INDEX12 · ТОО «Мастер»')])]),
el('ask12',input.value||'Счёт добавлен в INDEX12'),
p>=1?el('parsed12',[h('b','Склад · 2 400 000 ₸'),el('','ТОО «Мастер» · 17 июня'),p===1?el('confirm12','Подтверждаю создание документов'):null]):null,
p>=2?el('receipt12',[line('INDEX12','Расход добавлен'),p>=3?line('1С','Исходящая платёжка готова'):null,p>=4?el('todo12',[h('b','Задача в INDEX12'),el('','Запросить акт и ЭСФ по счёту № 18')]):null]):null
])]
}
const render=()=>h('div',{class:'filmGrid'},[el('copy12',[el('kicker',label),h('h2',title),h('p',desc),index===5?el('bankNote',[h('b','Дальше — только в банке.'),' Скачиваю платёжку и загружаю её в интернет-банк. Подписывает руководитель.']):null]),el('screenBox',[h('div',{class:'scene12 lesson-screen '+(mobile.value?'phone12 ':'')+'film'+index},[h('div',{class:'panel12 team-pane '},scene()),point.value?h('i',{key:point.value.key,class:'pointer12',style:{left:point.value.x+'px',top:point.value.y+'px'}}):null]),index===5?el('caption12','Пример диалога. Помощник не отправляет деньги.'):null])])
createApp({render}).mount(host)
let n=0
async function play(){
clear()
let id=serial
const wait=async ms=>{await new Promise(r=>setTimeout(r,ms));if(id!==serial)throw 'cancel'}
async function aim(sel){
await nextTick();let e=host.querySelector(sel),box=host.querySelector('.lesson-screen').getBoundingClientRect()
if(!e)return
let r=e.getBoundingClientRect();point.value={key:++n,x:r.x-box.x+r.width*.55,y:r.y-box.y+r.height*.55}
await wait(650);point.value=null
}
const type=async t=>{for(let ch of t){input.value+=ch;await wait(28)}}
try{
await wait(780)
if(!index){
await type('Выставь ТОО «Арендатор» счёт за июнь на 3 200 000 ₸.');phase.value=1;await wait(1500);await aim('.confirm12');phase.value=2
}else if(index>=6){
const steps=[
['.gPast','.gPast','.gNext','.gNext'],
['.calendarMark','.calAlert','.dayVoice'],
['.jDate','.jMenu','.jCsv'],
['.rClient','.rPay','.rPdf'],
['.themeNight','.themeDay']
][index-6]
for(const [i,selector] of steps.entries()){await aim(selector);phase.value=i+1;await wait(index===6?1150:1250)}
}else if(index===1){
await aim('.tasktitle');phase.value=1;await wait(300);await type('Монтаж входит в 2 400 000 ₸?');await aim('.compose svg:last-child');phase.value=2;await wait(850);phase.value=3;await wait(1600);await aim('.approval-actions button');phase.value=4
}else if(index===2){
await aim('.aim12');phase.value=1;await wait(550);await aim('.query12');await type('счёт');phase.value=2;await wait(440);await aim('.file-source-button');phase.value=3;await wait(1300);await aim('.team-attachment-library');phase.value=2;await wait(1100);await aim('.file-source-button');phase.value=3
}else if(index===3){
await aim('.sync12');phase.value=1;await wait(600);await aim('.query12');await type('Мастер');phase.value=2;await wait(850);await aim('.sync12');phase.value=3
}else if(index===4){
await aim('.aim12');phase.value=1;await wait(640);await aim('.sync12');phase.value=2;await wait(680);await aim('[title="Прогноз"]');let b=host.querySelector('[title="Прогноз"]');if(b?.getAttribute('aria-pressed')==='false')b.click();phase.value=3
}else{
await type('Подготовь платёжку в 1С по счёту № 18. Напомни про акт.');phase.value=1;await wait(1400);await aim('.confirm12');phase.value=2;await wait(820);phase.value=3;await wait(850);phase.value=4
}
loop=setTimeout(()=>{if(active===film&&serial===id)play()},3000)
}catch(e){if(e!=='cancel')throw e}
}
const film=register(host.querySelector('.lesson-screen'),play,haltFilm)
})
for(const id of ['balances','graphs','team','files','mcp','parties','invoice','agenda','journal','receipt','appearance'])$('films').append($(id))
window.addEventListener('scroll',settleView,{passive:true})
window.addEventListener('resize',settleView)
document.addEventListener('visibilitychange',settleView)
window.addEventListener('pageshow',settleView)
reduced.addEventListener('change',()=>{deactivate();settleView()})
const sizes=new ResizeObserver(settleView)
films.forEach(f=>sizes.observe(f.node))
settleView()
}

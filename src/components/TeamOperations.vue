<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue';
import { teamApi, teamError, useTeamChatStore } from '@/stores/teamChatStore';
import { localDay } from '@/utils/teamTasks';
import UiIcon from './UiIcon.vue';
import TeamFinanceMessage from './TeamFinanceMessage.vue';
import TeamFinanceDialog from './TeamFinanceDialog.vue';
import TeamWalletBalances from './TeamWalletBalances.vue';
const chat = useTeamChatStore();
const filterPanelId = useId(), filterPanel = ref(null), filterButton = ref(null), allTotal = ref(0);
const root = ref(null), filtersOpen = ref(false), view = ref('list'), rows = ref([]), total = ref(0), nextOffset = ref(null), loading = ref(false), error = ref(''), opened = ref(null);
const createOpen = ref(false), createControls = ref(null), createButton = ref(null), createChoices = ref(null), createPanelId = useId();
const walletsOpen = ref(false), walletsPanelId = useId(), walletsPanel = ref(null), walletButton = ref(null), toolbar = ref(null), toolbarHeight = ref(46);
const facets = ref({ projects:[], people:[], accounts:[], categories:[], parties:[] });
const defaults = () => ({ q:'', type:'', phase:'', person:'', projectId:'', accountId:'', categoryId:'', party:'', from:'', to:'' });
const filters = reactive(defaults());
const activeFilters = computed(() => Object.entries(filters).some(([key,value]) => key !== 'q' && value));
const scope = computed(() => `${chat.me?.workspaceId || ''}:${chat.me?.actorId || ''}`);
const canReadAll = computed(() => chat.me?.owner === true || chat.me?.role === 'director');
const types = { income:'Доход', expense:'Расход', transfer:'Перевод' };
const field = (row, label) => row.financeOperation.rows.find(item => item.label === label)?.value || '';
const detail = row => row.financeOperation.type === 'transfer' ? [field(row,'Кошелёк списания'),field(row,'Кошелёк зачисления')].filter(Boolean).join(' → ') || 'Перевод' : [field(row,'Категория'),field(row,'Подкатегория')].filter(Boolean).join(' → ') || row.financeOperation.description || types[row.financeOperation.type];
const compactMoney = row => `${row.financeOperation.type === 'income' ? '+' : row.financeOperation.type === 'expense' ? '−' : ''}${new Intl.NumberFormat('ru-RU',{notation:'compact',maximumFractionDigits:1}).format(Math.abs(row.financeOperation.amount))} ₸`;
const fullMoney = row => new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(row.financeOperation.amount)+' ₸';
const day = value => value?.split('-').reverse().join('.') || '—';
let controller, timer, clock, generation = 0, disposed = false, hydrating = false, currentDay = localDay();
function remember() {
  try { localStorage.setItem('index12-operations:'+scope.value,JSON.stringify({ view:view.value, filters:{...filters} })); } catch { /* Optional preferences. */ }
}
async function load(append = false) {
  clearTimeout(timer); controller?.abort();
  const request = controller = new AbortController(), ticket = ++generation;
  loading.value = true; error.value = '';
  try {
    const {data} = await teamApi.get('/operations',{params:{...filters,person:canReadAll.value ? filters.person : '',offset:append ? nextOffset.value : 0,limit:80},signal:request.signal});
    if (disposed || ticket !== generation) return;
    rows.value = append ? [...new Map([...rows.value,...data.operations].map(row => [row.operationId,row])).values()] : data.operations;
    total.value = data.total; allTotal.value = data.allTotal ?? data.total; nextOffset.value = data.nextOffset; facets.value = {...facets.value,...data.facets};
  } catch(e) { if (!disposed && ticket === generation && !request.signal.aborted) error.value = teamError(e); }
  finally { if (!disposed && ticket === generation) loading.value = false; }
}
function schedule() {
  clearTimeout(timer); controller?.abort(); ++generation; loading.value = true;
  timer = setTimeout(() => load(),200);
}
watch(filters,() => { if (!hydrating) { remember(); rows.value = []; nextOffset.value = null; total.value = 0; schedule(); } },{deep:true,flush:'sync'});
watch(view,remember);
watch([scope,canReadAll],() => {
  hydrating = true; view.value = 'list'; Object.assign(filters,defaults());
  try {
    const saved = JSON.parse(localStorage.getItem('index12-operations:'+scope.value) || '{}');
    if (['list','tiles'].includes(saved.view)) view.value = saved.view;
    for (const key of Object.keys(defaults())) if (typeof saved.filters?.[key] === 'string') filters[key] = saved.filters[key];
  } catch { /* Optional preferences. */ }
  if (!canReadAll.value) filters.person = '';
  hydrating = false; rows.value = []; total.value = 0; allTotal.value = 0; nextOffset.value = null; opened.value = null; createOpen.value = false; walletsOpen.value = false;
  void load();
},{immediate:true});
watch(() => chat.state,() => { if (!loading.value && !opened.value) schedule(); });
function openOperation(row) { opened.value = { messageId:row.messageId || undefined, operationId:row.operationId }; }
function closeOperation() { opened.value = null; void load(); walletsPanel.value?.refresh(); }
function toggleWallets() { walletsOpen.value = !walletsOpen.value; filtersOpen.value = false; createOpen.value = false; }
function closeWallets() { walletsOpen.value = false; walletButton.value?.focus({preventScroll:true}); }
function filterWallet(id) { filters.accountId = filters.accountId === id ? '' : id; }
async function toggleCreate() {
  createOpen.value = !createOpen.value;
  if (createOpen.value) {
    filtersOpen.value = false;
    await nextTick(); createChoices.value?.querySelector('button')?.focus({preventScroll:true});
  }
}
function closeCreate() { createOpen.value = false; createButton.value?.focus({preventScroll:true}); }
function createOperation(type) { createOpen.value = false; opened.value = {type}; }
function source(row) {
  chat.selectSection('messages'); chat.requestedTaskId = row.taskId; chat.requestedTaskMessageId = row.taskId ? row.messageId : null; chat.requestedMessageId = row.taskId ? null : row.messageId;
}
function closeFilters() { filtersOpen.value = false; filterButton.value?.focus({preventScroll:true}); }
function outside(event) {
  if (!filterPanel.value?.contains(event.target) && !filterButton.value?.contains(event.target)) filtersOpen.value = false;
  if (!createControls.value?.contains(event.target)) createOpen.value = false;
}
let toolbarObserver;
onMounted(() => {
  document.addEventListener('pointerdown',outside);
  toolbarObserver = new ResizeObserver(() => { if (toolbar.value) toolbarHeight.value = toolbar.value.getBoundingClientRect().height; });
  if (toolbar.value) toolbarObserver.observe(toolbar.value);
  clock = setInterval(() => { const value = localDay(); if (value !== currentDay) { currentDay = value; void load(); } },60000);
});
onBeforeUnmount(() => { disposed = true; ++generation; controller?.abort(); clearTimeout(timer); clearInterval(clock); toolbarObserver?.disconnect(); document.removeEventListener('pointerdown',outside); });
</script>
<template>
  <section ref="root" class="team-operations" :style="{'--operations-toolbar-height': toolbarHeight + 'px'}" aria-label="Операции рабочего чата">
    <header ref="toolbar" class="operations-toolbar">
      <div class="operation-search"><input v-model="filters.q" type="search" maxlength="300" placeholder="Поиск операций" aria-label="Поиск операций" /></div>
      <button ref="walletButton" type="button" class="operation-wallet-button" aria-label="Кошельки" title="Кошельки" :aria-expanded="walletsOpen" :aria-controls="walletsPanelId" @click="toggleWallets"><UiIcon name="wallet" /><span>Кошельки</span><UiIcon :name="walletsOpen ? 'chevron-up' : 'chevron-down'" /></button>
      <span class="operation-count" aria-live="polite" :title="`Найдено ${total} из ${allTotal}; загружено ${rows.length}`">{{ total }}<template v-if="total !== allTotal"> / {{ allTotal }}</template></span>
      <button ref="filterButton" type="button" class="operation-tool" :class="{active:activeFilters}" aria-label="Фильтры операций" :aria-controls="filterPanelId" :aria-expanded="filtersOpen" @click="filtersOpen = !filtersOpen"><UiIcon name="filter" /><i v-if="activeFilters" aria-hidden="true" /></button>
      <button type="button" class="operation-tool" :aria-pressed="view === 'list'" aria-label="Список операций" @click="view = 'list'"><UiIcon name="list" /></button>
      <button type="button" class="operation-tool" :aria-pressed="view === 'tiles'" aria-label="Плитки операций" @click="view = 'tiles'"><UiIcon name="grid" /></button>
    </header>
    <div v-if="walletsOpen" :id="walletsPanelId" class="operation-wallet-panel" @keydown.esc.stop.prevent="closeWallets"><TeamWalletBalances ref="walletsPanel" :selected-id="filters.accountId" @filter="filterWallet" /></div>
    <section v-if="filtersOpen" :id="filterPanelId" ref="filterPanel" class="operation-filters" aria-label="Фильтры операций" @keydown.esc.stop.prevent="closeFilters">
      <label>Вид<select v-model="filters.type" class="ui-select"><option value="">Все операции</option><option v-for="(label,key) in types" :key="key" :value="key">{{ label }}</option></select></label>
      <label>План / факт<select v-model="filters.phase" class="ui-select"><option value="">План и факт</option><option value="plan">План</option><option value="fact">Факт</option></select></label>
      <label>Проект<select v-model="filters.projectId" class="ui-select"><option value="">Все проекты</option><option value="__none__">Без проекта</option><option v-for="item in facets.projects" :key="item._id" :value="item._id">{{ item.name }}</option></select></label>
      <label v-if="canReadAll">Кто создал<select v-model="filters.person" class="ui-select"><option value="">Все сотрудники</option><option v-for="item in facets.people" :key="item.id" :value="item.id">{{ item.name }}</option></select></label>
      <label>Кошелёк<select v-model="filters.accountId" class="ui-select"><option value="">Все кошельки</option><option v-for="item in facets.accounts" :key="item._id" :value="item._id">{{ item.name }}</option></select></label>
      <label>Контрагент<select v-model="filters.party" class="ui-select"><option value="">Все контрагенты</option><option v-for="item in facets.parties" :key="item.id" :value="item.id">{{ item.name }}</option></select></label>
      <label>Категория<select v-model="filters.categoryId" class="ui-select"><option value="">Все категории</option><option v-for="item in facets.categories" :key="item._id" :value="item._id">{{ item.name }}</option></select></label>
      <div class="operation-period"><label>С даты<input v-model="filters.from" type="date" /></label><label>По дату<input v-model="filters.to" type="date" /></label></div>
      <button type="button" class="operation-reset" @click="Object.assign(filters,defaults())">Сбросить фильтры</button>
    </section>
    <div v-if="error" class="operation-error" role="alert">{{ error }}<button type="button" @click="load()">Повторить</button></div>
    <div class="operations-scroll" :aria-busy="loading">
      <div v-if="view === 'list'" class="operation-list">
        <button v-for="row in rows" :key="row.operationId" type="button" class="operation-line" :data-type="row.financeOperation.type" :aria-label="`${types[row.financeOperation.type]}: ${fullMoney(row)}, ${day(row.date)}, ${row.phase === 'plan' ? 'план' : 'факт'}, ${detail(row)}`" @click="openOperation(row)">
          <time :datetime="row.date">{{ day(row.date) }}</time><span class="operation-phase" :data-phase="row.phase">{{ row.phase === 'plan' ? 'ПЛАН' : 'ФАКТ' }}</span><strong :title="fullMoney(row)">{{ compactMoney(row) }}</strong><span class="operation-line-text" :title="detail(row)">{{ detail(row) }}</span>
        </button>
      </div>
      <div v-else class="operation-tiles">
        <article v-for="row in rows" :key="row.operationId" class="operation-tile" :data-type="row.financeOperation.type">
          <header><span :title="row.creatorName">{{ row.creatorName }}</span><time :datetime="row.date">{{ day(row.date) }}</time><span class="operation-phase" :data-phase="row.phase">{{ row.phase === 'plan' ? 'ПЛАН' : 'ФАКТ' }}</span></header>
          <TeamFinanceMessage :message="{...row,_id:row.messageId,authorName:row.creatorName}" @open="openOperation(row)" />
          <button v-if="row.messageId" type="button" class="operation-source" :title="row.taskName || 'Общий чат'" @click="source(row)"><UiIcon :name="row.taskId ? 'check' : 'chat'" />{{ row.taskId ? 'В задачу' : 'В чат' }}</button>
        </article>
      </div>
      <p v-if="!rows.length" class="operation-empty" role="status">{{ loading ? 'Загрузка операций…' : 'Операций нет' }}</p>
      <button v-if="nextOffset !== null" type="button" class="operation-more" :disabled="loading" @click="load(true)">{{ loading ? 'Загрузка…' : 'Показать ещё' }}</button>
    </div>
    <div ref="createControls" class="operation-create" @keydown.esc.stop.prevent="closeCreate">
      <div v-if="createOpen" :id="createPanelId" ref="createChoices" class="operation-create-choices" role="group" aria-label="Создать операцию">
        <button type="button" @click="createOperation('income')"><UiIcon name="plus" /><span>Создать доход</span></button>
        <button type="button" @click="createOperation('expense')"><UiIcon name="minus" /><span>Создать расход</span></button>
        <button type="button" @click="createOperation('transfer')"><UiIcon name="transfer" /><span>Создать перевод</span></button>
      </div>
      <button ref="createButton" type="button" class="operation-create-button" aria-label="Создать операцию" :aria-expanded="createOpen" :aria-controls="createPanelId" @click="toggleCreate"><UiIcon :name="createOpen ? 'close' : 'plus'" /></button>
    </div>
    <TeamFinanceDialog v-if="opened" :type="opened.type" :message-id="opened.messageId" :operation-id="opened.operationId" @close="closeOperation" />
  </section>
</template>
<style scoped>
.team-operations { --operation-control-height:36px;--operations-toolbar-height:49px;position:relative;display:flex;flex-direction:column;flex:1;min-width:0;min-height:0;overflow:hidden;container-type:inline-size;font-size:13px; }
.operations-toolbar { display:flex;flex-wrap:nowrap;align-items:center;flex:none;gap:4px;min-width:0;padding:6px max(8px,var(--safe-area-right,0px)) 6px max(8px,var(--safe-area-left,0px));border-bottom:1px solid var(--codex-pane-border); }
.operation-search { position:relative;flex:1 1 0;min-width:0;height:var(--operation-control-height);border-radius:5px;background:var(--codex-pane-surface);overflow:hidden; }
.team-operations .operation-wallet-button { display:inline-flex; align-items:center; justify-content:center; gap:4px; flex:none; box-sizing:border-box; height:var(--operation-control-height); min-height:var(--operation-control-height); padding:0 8px; margin:0; border:1px solid var(--codex-pane-border); border-radius:5px; background:var(--codex-pane-surface); color:var(--codex-pane-text); font:inherit; font-size:13px; font-weight:400; line-height:18px; white-space:nowrap; cursor:pointer; }
.operation-wallet-button > .ui-icon { width:18px; height:18px; flex:none; }
.operation-wallet-button > .ui-icon:last-child { width:12px; height:12px; }
.operation-wallet-button[aria-expanded=true] { color:var(--codex-pane-accent); border-color:var(--codex-pane-accent); }
.operation-wallet-panel { display:flex; flex:0 1 auto; min-height:0; max-height:min(50%,380px); border-bottom:1px solid var(--codex-pane-border); overflow:hidden; }
.operation-search > input { position:absolute;inset:0 auto auto 0;box-sizing:border-box;width:calc(100% / .8125);height:calc(100% / .8125);min-width:0;margin:0;padding:5px 8px;border:0;border-radius:5px;background:transparent;color:var(--codex-pane-text);font:inherit;font-size:16px;font-weight:400;line-height:22px;transform:scale(.8125);transform-origin:top left; }
.operation-count { display:inline-flex;align-items:center;flex:none;height:var(--operation-control-height);padding:0 4px;color:var(--codex-pane-muted);font-size:11px;white-space:nowrap; }
.team-operations .operation-tool { display:grid;place-items:center;position:relative;box-sizing:border-box;width:var(--operation-control-height);min-width:var(--operation-control-height);height:var(--operation-control-height);min-height:var(--operation-control-height);flex:0 0 var(--operation-control-height);padding:4px;border:0;border-radius:5px;background:transparent;color:var(--codex-pane-muted);cursor:pointer; }
.operation-tool[aria-pressed=true],.operation-tool.active { color:var(--codex-pane-accent);background:var(--codex-pane-surface); }
.team-operations .operation-tool > .ui-icon { display:block;flex:none;width:18px;min-width:18px;height:18px;min-height:18px; }
.operation-tool > i { position:absolute;top:5px;right:4px;width:5px;height:5px;border-radius:50%;background:var(--codex-pane-accent); }
.team-operations > .operation-filters { position:absolute;z-index:20;top:calc(var(--operations-toolbar-height) + 4px);right:max(8px,var(--safe-area-right,0px));left:auto;width:min(380px,calc(100% - max(8px,var(--safe-area-left,0px)) - max(8px,var(--safe-area-right,0px))));min-width:0;max-height:calc(100% - var(--operations-toolbar-height) - 16px);box-sizing:border-box;display:grid;gap:8px;padding:12px;overflow:auto;overscroll-behavior:contain;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface);box-shadow:0 8px 26px #0003; }
.operation-filters label { display:grid;gap:4px;min-width:0;font-size:12px; }
.operation-filters :is(select,input) { box-sizing:border-box;width:100%;min-width:0;min-height:36px;padding:5px 8px;border:1px solid var(--codex-pane-border);border-radius:5px;background:var(--codex-pane-bg);color:var(--codex-pane-text);font:inherit; }
.operation-period { display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px; }
.operation-period input { text-align:center; }
.operation-period input::-webkit-date-and-time-value { text-align:center; }
.team-operations .operation-reset,.team-operations .operation-more { padding:6px 8px;min-height:36px;border:0;background:transparent;color:var(--codex-pane-accent);font:inherit;cursor:pointer; }
.operations-scroll { flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px max(8px,var(--safe-area-right,0px)) calc(64px + var(--safe-bottom-controls,12px)) max(8px,var(--safe-area-left,0px)); }
.operation-create { position:absolute;z-index:15;right:max(12px,var(--safe-area-right,0px));bottom:var(--safe-bottom-controls,12px);display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:calc(100% - 24px); }
.team-operations .operation-create-button { display:grid;place-items:center;flex:none;width:44px;height:44px;min-height:44px;padding:0;border:1px solid var(--codex-pane-border);border-radius:50%;background:var(--codex-pane-accent);color:var(--codex-pane-bg);cursor:pointer;box-shadow:0 2px 8px #0002; }
.operation-create-button .ui-icon { width:22px;height:22px; }
.operation-create-choices { max-width:100%;padding:4px;border:1px solid var(--codex-pane-border);border-radius:8px;background:var(--codex-pane-surface);box-shadow:0 4px 18px #0003; }
.team-operations .operation-create-choices button { display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 12px;border:0;border-radius:5px;background:transparent;color:var(--codex-pane-text);font:inherit;text-align:left;cursor:pointer; }
.operation-create-choices button:hover { background:var(--codex-pane-bg); }
.operation-create-choices .ui-icon { flex:none;width:18px;height:18px; }
.operation-list { display:grid;gap:4px; }
.operation-line,.operation-tile { --operation-color:var(--codex-pane-muted);border:1px solid color-mix(in srgb,var(--operation-color) 30%,var(--codex-pane-border));border-left:2px solid var(--operation-color);border-radius:5px;background:color-mix(in srgb,var(--operation-color) 8%,var(--codex-pane-surface)); }
[data-type=income] { --operation-color:var(--op-income-color,#34c759);--operation-plan-color:#34c759; }
[data-type=expense] { --operation-color:var(--op-expense-color,#ff3b30);--operation-plan-color:#ff3b30; }
[data-type=transfer] { --operation-color:var(--op-transfer-color,#8fa5bf);--operation-plan-color:#8fa5bf; }
.team-operations .operation-line { display:grid;grid-template-columns:72px 38px 94px minmax(0,1fr);align-items:center;gap:8px;min-width:0;width:100%;min-height:32px;padding:3px 7px;color:var(--codex-pane-text);font:inherit;font-size:12px;text-align:left;cursor:pointer; }
.operation-line time { color:var(--codex-pane-muted);font-size:11px;white-space:nowrap; }
.operation-line strong { min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:500;color:var(--operation-color); }
.operation-line-text { min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--operation-color); }
.operation-phase { flex:none;padding:1px 4px;border:1px solid var(--codex-pane-border);border-radius:4px;color:var(--codex-pane-muted);font-size:9px;line-height:14px;text-align:center;white-space:nowrap; }
.operation-phase[data-phase=plan] { color:#111;border-color:var(--operation-plan-color);background:var(--operation-plan-color); }
.operation-tiles { display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));align-items:start;gap:8px; }
.operation-tile { min-width:0;padding:8px 10px; }
.operation-tile > header { display:flex;align-items:center;gap:6px;color:var(--codex-pane-muted);font-size:11px; }
.operation-tile > header > span:first-child { flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap; }
.operation-tile time { white-space:nowrap; }
.team-operations .operation-source { display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:4px 0;border:0;background:transparent;color:var(--codex-pane-muted);font:inherit;font-size:11px;cursor:pointer; }
.operation-source .ui-icon { width:14px;height:14px; }
.operation-empty { margin:16px 0;color:var(--codex-pane-muted);font-size:13px;text-align:center; }
.operation-error { flex:none;padding:8px;color:var(--codex-pane-danger);font-size:12px; }
.team-operations :is(button,input,select):focus-visible { outline:2px solid var(--codex-pane-accent);outline-offset:-2px; }
.team-operations :is(button,input,select):focus:not(:focus-visible) { outline:none;box-shadow:none; }
@container(max-width:500px) { .team-operations .operation-line { grid-template-columns:62px 34px 76px minmax(0,1fr);gap:5px;padding-inline:5px;font-size:11px; }.operation-line time { font-size:10px; }.operation-line strong { font-size:11px; } }
@container(max-width:500px) { .operation-count { position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap; } }
@container(max-width:360px) { .operations-toolbar { gap:3px; }.team-operations .operation-wallet-button { width:var(--operation-control-height);padding:0; }.operation-wallet-button > span,.operation-wallet-button > .ui-icon:last-child { display:none; } }
@media(pointer:coarse) { .team-operations { --operation-control-height:44px;--operations-toolbar-height:57px; }.team-operations .operation-line { min-height:36px; }.operation-filters :is(select,input) { min-height:40px; } }
</style>

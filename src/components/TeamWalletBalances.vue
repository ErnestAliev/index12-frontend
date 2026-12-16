<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { teamApi, teamError, useTeamChatStore } from '@/stores/teamChatStore';
import UiIcon from './UiIcon.vue';

const props = defineProps({ selectedId: { type: String, default: '' } });
const emit = defineEmits(['filter']);
const chat = useTeamChatStore();
const wallets = ref([]), loading = ref(false), error = ref(''), filterOpen = ref(false);
const asOf = ref(''), forecastTo = ref(''), endDate = ref('');
const options = reactive({ open: true, hidden: false, forecast: false, balance: 'all', sort: 'default' });
const scope = computed(() => `${chat.me?.workspaceId || ''}:${chat.me?.actorId || ''}`);
const grants = computed(() => JSON.stringify([scope.value, chat.me?.owner, chat.me?.accountIds, chat.me?.permissions?.access?.chat]));
const visible = computed(() => {
  const result = wallets.value.filter(row => (row.hidden ? options.hidden : options.open) &&
    (options.balance === 'all' || options.balance === 'positive' && Number(row.balance) > 0 || options.balance === 'negative' && Number(row.balance) < 0 || options.balance === 'nonZero' && Number(row.balance) !== 0));
  if (options.sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  else if (options.sort === 'asc') result.sort((a, b) => Number(a.balance) - Number(b.balance));
  else if (options.sort === 'desc') result.sort((a, b) => Number(b.balance) - Number(a.balance));
  return result;
});
const total = key => (visible.value.reduce((sum, row) => sum + Math.round(Number(row[key]) * 100), 0) / 100).toFixed(2);
const money = value => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const day = value => value ? value.split('-').reverse().join('.') : '';
const filterActive = computed(() => options.balance !== 'all' || options.sort !== 'default');
let disposed = false, controller, generation = 0, clock;
function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem('index12-operation-wallets:' + scope.value) || '{}');
    for (const key of ['open', 'hidden', 'forecast']) if (typeof saved[key] === 'boolean') options[key] = saved[key];
    if (['all', 'positive', 'negative', 'nonZero'].includes(saved.balance)) options.balance = saved.balance;
    if (['default', 'name', 'asc', 'desc'].includes(saved.sort)) options.sort = saved.sort;
  } catch { /* Optional preferences. */ }
}
watch(options, () => { try { localStorage.setItem('index12-operation-wallets:' + scope.value, JSON.stringify(options)); } catch { /* Optional preferences. */ } });
async function refresh() {
  const ticket = ++generation;
  controller?.abort(); const request = new AbortController(); controller = request;
  loading.value = true; error.value = '';
  try {
    const { data } = await teamApi.get('/finance/wallets', { params: endDate.value ? { to: endDate.value } : {}, signal: request.signal });
    if (disposed || ticket !== generation) return;
    wallets.value = data.wallets; asOf.value = data.asOf; forecastTo.value = data.forecastTo;
  } catch (e) {
    if (!disposed && ticket === generation && !request.signal.aborted) { wallets.value = []; error.value = teamError(e); }
  } finally { if (!disposed && ticket === generation) loading.value = false; }
}
function setEnd(value) { endDate.value = value; void refresh(); }
function escapeFilters(event) { if (filterOpen.value) { filterOpen.value = false; event.stopPropagation(); } }
function returned() { if (!document.hidden) void refresh(); }
watch(grants, () => { controller?.abort(); ++generation; wallets.value = []; endDate.value = ''; void refresh(); });
onMounted(() => {
  restore(); void refresh();
  clock = setInterval(() => { if (!document.hidden) void refresh(); }, 60000);
  window.addEventListener('focus', returned);
});
onBeforeUnmount(() => { disposed = true; ++generation; controller?.abort(); clearInterval(clock); window.removeEventListener('focus', returned); });
defineExpose({ refresh });
</script>

<template>
  <section class="team-wallets" aria-label="Остатки кошельков" :aria-busy="loading" @keydown.esc="escapeFilters">
    <div class="wallet-controls" role="group" aria-label="Видимость и прогноз кошельков">
      <button type="button" :aria-pressed="options.open" title="Открытые кошельки" @click="options.open = !options.open"><UiIcon name="wallet" /><span>Открытые</span></button>
      <button type="button" :aria-pressed="options.hidden" title="Скрытые кошельки" @click="options.hidden = !options.hidden"><UiIcon :name="options.hidden ? 'view' : 'view-off'" /><span>Скрытые</span></button>
      <div class="wallet-tools">
        <button type="button" class="wallet-icon" :aria-pressed="filterOpen" :class="{ active: filterActive }" aria-label="Фильтр остатков" title="Фильтр и сортировка" @click="filterOpen = !filterOpen"><UiIcon name="filter" /></button>
        <button type="button" class="wallet-icon" :aria-pressed="options.forecast" aria-label="Показать прогноз с будущими платежами" title="Прогноз с будущими платежами" @click="options.forecast = !options.forecast"><UiIcon name="forecast" /></button>
        <button type="button" class="wallet-icon" :disabled="loading" aria-label="Обновить остатки" title="Обновить остатки" @click="refresh"><UiIcon name="refresh" /></button>
      </div>
    </div>
    <div v-if="filterOpen" class="wallet-filters">
      <select v-model="options.balance" aria-label="Фильтр по остатку"><option value="all">Все остатки</option><option value="positive">Положительные</option><option value="negative">Отрицательные</option><option value="nonZero">Ненулевые</option></select>
      <select v-model="options.sort" aria-label="Сортировка кошельков"><option value="default">По умолчанию</option><option value="name">По названию</option><option value="desc">Остаток по убыванию</option><option value="asc">Остаток по возрастанию</option></select>
    </div>
    <div class="wallet-period">
      <span v-if="asOf">Остатки на {{ day(asOf) }}</span>
      <label v-if="options.forecast">Прогноз до<input type="date" :value="endDate || forecastTo" :min="asOf" aria-label="Дата прогноза" @change="setEnd($event.target.value)" /></label>
    </div>
    <p v-if="error" class="wallet-error" role="alert">{{ error }}</p>
    <div class="wallet-list" :class="{ forecast: options.forecast }">
      <button v-for="row in visible" :key="row.id" type="button" class="wallet-row" :class="{ selected: selectedId === row.id }" :aria-pressed="selectedId === row.id" :aria-label="`Фильтровать операции: ${row.name}, остаток ${money(row.balance)} тенге`" @click="emit('filter', row.id)">
        <span class="wallet-name" :title="row.name"><UiIcon v-if="row.hidden" name="view-off" /><span>{{ row.name }}</span></span>
        <span class="wallet-money" :class="{ negative: Number(row.balance) < 0 }">{{ money(row.balance) }} ₸</span>
        <template v-if="options.forecast"><UiIcon class="wallet-arrow" name="chevron-right" /><span class="wallet-money" :class="{ positive: Number(row.futureBalance) > Number(row.balance), negative: Number(row.futureBalance) < Number(row.balance) || Number(row.futureBalance) < 0 }">{{ money(row.futureBalance) }} ₸</span></template>
      </button>
      <p v-if="!visible.length && !error" class="wallet-empty" role="status">{{ loading ? 'Загрузка кошельков…' : !wallets.length ? 'Нет доступных кошельков' : 'Кошельки не найдены по фильтру' }}</p>
    </div>
    <div v-if="visible.length" class="wallet-total" :class="{ forecast: options.forecast }"><span>Итого</span><span class="wallet-money">{{ money(total('balance')) }} ₸</span><template v-if="options.forecast"><UiIcon class="wallet-arrow" name="chevron-right" /><span class="wallet-money">{{ money(total('futureBalance')) }} ₸</span></template></div>
  </section>
</template>

<style scoped>
.team-wallets { display:flex; flex-direction:column; min-width:0; min-height:0; width:100%; color:var(--codex-pane-text); background:var(--codex-pane-bg); font-size:13px; }
.wallet-controls { display:flex; align-items:center; gap:4px; flex:none; padding:4px max(8px,var(--safe-area-right,0px)) 4px max(8px,var(--safe-area-left,0px)); }
.wallet-controls button { display:inline-flex; align-items:center; justify-content:center; gap:5px; flex:none; min-height:34px; margin:0; padding:4px 8px; border:0; border-radius:5px; background:transparent; color:var(--codex-pane-muted); font:inherit; font-size:12px; cursor:pointer; }
.wallet-controls button[aria-pressed=true],.wallet-controls button.active { color:var(--codex-pane-accent); background:var(--codex-pane-surface); }
.wallet-controls button:disabled { opacity:.5; cursor:default; }
.wallet-controls .wallet-icon { width:34px; padding:4px; }
.wallet-tools { display:flex; align-items:center; margin-left:auto; gap:2px; }
.team-wallets .ui-icon { width:17px; height:17px; flex:none; }
.wallet-filters { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); flex:none; gap:6px; padding:4px 8px; }
.wallet-filters select,.wallet-period input { box-sizing:border-box; min-width:0; width:100%; min-height:32px; padding:4px 6px; border:1px solid var(--codex-pane-border); border-radius:5px; background:var(--codex-pane-surface); color:var(--codex-pane-text); font:inherit; font-size:12px; }
.wallet-period { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px 10px; flex:none; padding:4px 8px; color:var(--codex-pane-muted); font-size:11px; }
.wallet-period label { display:flex; align-items:center; gap:6px; margin:0; font:inherit; }
.wallet-period input { width:126px; text-align:center; }
.wallet-period input::-webkit-date-and-time-value { text-align:center; }
.wallet-list { min-height:0; overflow:auto; overscroll-behavior:contain; scrollbar-gutter:stable; padding:0 max(8px,var(--safe-area-right,0px)) 0 max(8px,var(--safe-area-left,0px)); }
.wallet-row,.wallet-total { display:grid; grid-template-columns:minmax(0,1fr) max-content; align-items:center; gap:6px; width:100%; box-sizing:border-box; padding:8px 4px; }
.wallet-row { min-height:36px; margin:0; border:0; border-bottom:1px solid var(--codex-pane-border); border-radius:0; background:transparent; color:inherit; text-align:left; font:inherit; font-size:13px; cursor:pointer; }
.wallet-row.selected { background:color-mix(in srgb,var(--codex-pane-accent) 10%,transparent); }
.wallet-name { display:flex; align-items:center; gap:5px; min-width:0; }
.wallet-name > span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.wallet-name .ui-icon { width:13px; height:13px; color:var(--codex-pane-muted); }
.wallet-money { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
.wallet-money.negative { color:var(--op-expense-color,#ff3b30); }
.wallet-money.positive { color:var(--op-income-color,#34c759); }
.forecast .wallet-row,.wallet-total.forecast { grid-template-columns:minmax(0,1fr) max-content 12px max-content; }
.team-wallets .wallet-arrow { width:12px; height:12px; color:var(--codex-pane-muted); }
.wallet-total { flex:none; border-top:1px solid var(--codex-pane-border); padding:8px 12px; font-size:12px; }
.wallet-empty,.wallet-error { margin:8px 0; padding:0 8px; font-size:12px; }
.wallet-error { flex:none; color:var(--codex-pane-danger); }
.team-wallets :is(button,input,select):focus { outline:none; box-shadow:none; }
.team-wallets :is(button,input,select):focus-visible { outline:2px solid var(--codex-pane-accent); outline-offset:-2px; }
@container(max-width:420px) { .forecast .wallet-row,.wallet-total.forecast { gap:4px; font-size:11px; }.wallet-controls { gap:2px; }.wallet-controls button { padding-inline:6px; } }
@media(pointer:coarse) { .wallet-controls button,.wallet-row { min-height:44px; }.wallet-controls .wallet-icon { width:40px; }.wallet-filters select,.wallet-period input { min-height:36px; } }
</style>

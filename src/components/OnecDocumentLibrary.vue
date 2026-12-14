<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { businessApi, businessError } from '@/services/businessApi';
import UiIcon from './UiIcon.vue';

const props = defineProps({ workspaceId: { type: String, required: true }, search: { type: String, default: '' }, searchBy: { type: String, default: 'all' } });
const emit = defineEmits(['summary']);
const documents = ref([]), total = ref(0), allTotal = ref(0), nextOffset = ref(null);
const groups = ref([]), types = ref([]), organizations = ref([]), parties = ref([]);
const sync = ref({ running: false, status: 'empty', errors: [] });
const loading = ref(false), refreshing = ref(false), error = ref(''), downloading = ref(''), selected = ref('');
const filters = reactive({ direction: '', group: '', collection: '', organizationRef: '', partyRef: '', from: '', to: '' });
const filteredTypes = computed(() => types.value.filter(type => !filters.group || type.group === filters.group));
const activeFilters = computed(() => props.search || Object.values(filters).some(Boolean));
const detail = ref(null), detailLoading = ref(false), detailError = ref('');
const selectedDocument = computed(() => detail.value?.document.id === selected.value ? detail.value.document : documents.value.find(row => row.id === selected.value));
const esf = computed(() => detail.value?.document.id === selected.value ? detail.value.esf : null);
const isEsf = computed(() => selectedDocument.value?.collection === 'Document_ЭСФ');
const headers = { 'x-index12-workspace-id': props.workspaceId };
let disposed = false, generation = 0, controller, poll, debounce, detailController;
let indexUpgradeRequested = false;
watch(() => sync.value.needsRefresh && !sync.value.running, needed => {
  if (!needed || indexUpgradeRequested || disposed) return;
  indexUpgradeRequested = true;
  void refresh();
});

function summary() { emit('summary', { total: total.value, allTotal: allTotal.value, busy: refreshing.value || sync.value.running }); }
function date(value, time = false) {
  if (!value || String(value).startsWith('0001-')) return '—';
  if (!time) return String(value).slice(0, 10).split('-').reverse().join('.');
  const instant = new Date(value);
  return Number.isNaN(instant.getTime()) ? '—' : instant.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
}
function amount(row) {
  if (row.amount == null || !Number.isFinite(Number(row.amount))) return '';
  return Number(row.amount).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + (row.currency ? ` ${row.currency}` : '');
}
function fileLabel(row) { return row.pdf?.source === 'ONEC_NATIVE' ? 'PDF 1С' : row.pdf ? 'PDF INDEX12' : 'Запись 1С'; }
function flowLabel(row) { return row.flow === 'incoming' ? 'Входящий' : row.flow === 'outgoing' ? 'Исходящий' : row.direction || ''; }
function number(value, digits = 2) { return value == null || value === '' ? '—' : Number.isFinite(Number(value)) ? Number(value).toLocaleString('ru-RU', { maximumFractionDigits: digits }) : String(value); }
async function loadDetail(id) {
  detailController?.abort(); detailError.value = ''; detail.value = null; detailLoading.value = false;
  if (!id) return;
  const current = new AbortController(); detailController = current; detailLoading.value = true;
  try {
    const { data } = await businessApi.get(`/onec/documents/${id}`, { headers, signal: current.signal, timeout: 60000 });
    if (!disposed && !current.signal.aborted && selected.value === id) {
      detail.value = data;
      documents.value = documents.value.map(row => row.id === id ? { ...row, ...data.document } : row);
    }
  } catch (e) { if (!disposed && !current.signal.aborted && selected.value === id) detailError.value = businessError(e); }
  finally { if (!disposed && !current.signal.aborted && selected.value === id) detailLoading.value = false; }
}
watch(selected, id => loadDetail(id));
function schedulePoll() {
  clearTimeout(poll);
  if (!disposed && sync.value.running) poll = setTimeout(() => load(false, true), 2500);
}
async function load(append = false, background = false) {
  clearTimeout(poll);
  const ticket = ++generation;
  controller?.abort();
  const current = new AbortController(); controller = current;
  loading.value = true;
  if (!background) error.value = '';
  try {
    // Reload the visible range while a scan is changing the result ordering.
    const { data } = await businessApi.get('/onec/documents', { headers, signal: current.signal, params: {
      ...filters, q: props.search, searchBy: props.searchBy, offset: append ? nextOffset.value : 0,
    } });
    if (disposed || ticket !== generation) return;
    documents.value = append ? [...documents.value, ...data.documents.filter(row => !documents.value.some(old => old.id === row.id))] : data.documents;
    total.value = data.total; allTotal.value = data.allTotal; nextOffset.value = data.nextOffset;
    groups.value = data.groups; types.value = data.types; organizations.value = data.organizations; parties.value = data.parties;
    sync.value = data.sync;
    if (!documents.value.some(row => row.id === selected.value)) selected.value = '';
    error.value = '';
  } catch (e) {
    if (!disposed && ticket === generation && !current.signal.aborted) error.value = businessError(e);
  } finally {
    if (!disposed && ticket === generation) { loading.value = false; summary(); schedulePoll(); }
  }
}
async function refresh() {
  if (refreshing.value || sync.value.running) return;
  refreshing.value = true; error.value = ''; summary();
  try {
    const { data } = await businessApi.post('/onec/documents/refresh', {}, { headers });
    if (disposed) return;
    sync.value = data.sync;
    await load();
    if (selected.value) void loadDetail(selected.value);
  } catch (e) { if (!disposed) error.value = businessError(e); }
  finally { if (!disposed) { refreshing.value = false; summary(); } }
}
async function download(row) {
  if (downloading.value) return;
  downloading.value = row.id; error.value = '';
  try {
    const { data } = await businessApi.get(`/onec/documents/${row.id}/pdf`, { headers, responseType: 'blob' });
    if (disposed) return;
    const url = URL.createObjectURL(data), link = document.createElement('a');
    link.href = url; link.download = `Счёт-${row.number || row.ref}.pdf`; link.hidden = true;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) {
    if (disposed) return;
    let message = businessError(e);
    if (e.response?.data instanceof Blob) {
      try { const body = JSON.parse(await e.response.data.text()); message = body.message || body.error?.message || message; } catch { /* Retain the network error. */ }
    }
    error.value = message;
  } finally { if (!disposed) downloading.value = ''; }
}
function chooseGroup(id) { filters.group = id; filters.collection = ''; }
function escapeDetail(event) { if (selected.value) { selected.value = ''; event.stopPropagation(); } }
function reset() { Object.assign(filters, { direction: '', group: '', collection: '', organizationRef: '', partyRef: '', from: '', to: '' }); }
watch(() => filters.direction, () => { filters.collection = ''; });
watch([filters, () => props.search, () => props.searchBy], () => {
  clearTimeout(debounce); clearTimeout(poll); controller?.abort(); ++generation;
  loading.value = false; selected.value = '';
  debounce = setTimeout(() => load(), 200);
});
onMounted(async () => { await load(); if (!disposed && !error.value && sync.value.status === 'empty') void refresh(); });
onBeforeUnmount(() => { disposed = true; ++generation; controller?.abort(); detailController?.abort(); clearTimeout(poll); clearTimeout(debounce); });
defineExpose({ refresh });
</script>

<template>
  <section class="onec-library" aria-label="Документы 1С" :aria-busy="loading || refreshing" @keydown.esc="escapeDetail">
    <nav class="onec-groups" aria-label="Типы документов 1С">
      <button type="button" :aria-pressed="!filters.group" @click="chooseGroup('')">Все <span>{{ allTotal }}</span></button>
      <button v-for="item in groups" :key="item.id" type="button" :aria-pressed="filters.group === item.id" @click="chooseGroup(item.id)">
        {{ item.label }} <span>{{ item.count }}</span>
      </button>
    </nav>
    <div class="onec-filters">
      <select v-model="filters.direction" aria-label="Направление документов"><option value="">Все направления</option><option value="incoming">Входящие</option><option value="outgoing">Исходящие</option></select>
      <select v-model="filters.collection" aria-label="Вид документа"><option value="">Все виды документов</option><option v-for="type in filteredTypes" :key="type._id" :value="type._id">{{ type.name }}</option></select>
      <select v-model="filters.organizationRef" aria-label="Организация"><option value="">Все организации</option><option v-for="item in organizations" :key="item._id" :value="item._id">{{ item.name }}</option></select>
      <select v-model="filters.partyRef" aria-label="Контрагент"><option value="">Все контрагенты</option><option v-for="item in parties" :key="item._id" :value="item._id">{{ item.name }}</option></select>
      <label class="onec-date"><span>С</span><input v-model="filters.from" type="date" aria-label="Документы с даты" /></label>
      <label class="onec-date"><span>По</span><input v-model="filters.to" type="date" aria-label="Документы по дату" /></label>
      <button v-if="Object.values(filters).some(Boolean)" type="button" class="onec-icon" title="Сбросить фильтры" aria-label="Сбросить фильтры" @click="reset"><UiIcon name="close" /></button>
    </div>
    <div class="onec-sync" role="status" aria-live="polite">
      <span v-if="sync.running">Обновление: {{ sync.completedTypes }} / {{ sync.totalTypes || '…' }} · {{ sync.processed }} документов<span v-if="sync.currentType"> · {{ sync.currentType }}</span></span>
      <span v-else-if="sync.interrupted">Обновление прервано</span>
      <span v-else-if="sync.status === 'partial'">Обновлено частично · {{ date(sync.finishedAt, true) }}</span>
      <span v-else-if="sync.finishedAt">{{ sync.status === 'error' ? 'Ошибка обновления' : 'Обновлено' }} · {{ date(sync.finishedAt, true) }}</span>
      <span v-else>Документы 1С</span>
      <button type="button" :disabled="refreshing || sync.running" @click="refresh"><UiIcon name="refresh" />Обновить</button>
    </div>
    <div v-if="error" class="onec-error" role="alert">{{ error }} <button type="button" @click="load()">Повторить</button></div>
    <details v-if="sync.errors?.length" class="onec-errors">
      <summary>Не удалось обновить: {{ sync.errors.length }}</summary>
      <p v-for="(item, index) in sync.errors" :key="index"><strong v-if="item.label">{{ item.label }}: </strong>{{ item.message }}</p>
    </details>
    <div class="onec-content" :class="{ 'has-detail': selectedDocument }">
      <div class="onec-list">
        <p v-if="!documents.length" class="onec-empty" role="status">{{ loading ? 'Загрузка…' : sync.running ? 'Загружаем документы из 1С…' : activeFilters ? 'Документы не найдены' : 'Документы ещё не загружены' }}<button v-if="!activeFilters && !loading && !sync.running" type="button" :disabled="refreshing" @click="refresh">Загрузить из 1С</button></p>
        <button v-for="row in documents" :key="row.id" type="button" class="onec-row" :class="{ selected: selected === row.id }" :aria-expanded="selected === row.id" @click="selected = selected === row.id ? '' : row.id">
          <UiIcon :name="row.pdf ? 'file' : 'sheet'" />
          <span class="onec-row-date">{{ date(row.date) }}</span>
          <span class="onec-row-main"><span class="onec-document-title">{{ row.type }} № {{ row.incomingNumber || row.number || '—' }}</span><span class="onec-row-parties">{{ [flowLabel(row), row.organization, row.party].filter(Boolean).join(' · ') }}</span><span v-if="row.contractNumber" class="onec-row-contract">Договор {{ row.contractNumber }}<template v-if="row.contractDate"> от {{ date(row.contractDate) }}</template></span></span>
          <span class="onec-row-amount">{{ amount(row) }}<span>{{ fileLabel(row) }}</span></span>
        </button>
        <button v-if="nextOffset !== null" type="button" class="onec-more" :disabled="loading || sync.running" @click="load(true)">Показать ещё</button>
      </div>
      <aside v-if="selectedDocument" class="onec-detail" aria-label="Сведения о документе">
        <header><h3>{{ selectedDocument.type }}</h3><button type="button" class="onec-icon" aria-label="Закрыть сведения" @click="selected = ''"><UiIcon name="close" /></button></header>
        <div v-if="detailLoading" class="onec-detail-state" role="status">Загрузка сведений из 1С…</div>
        <div v-if="detailError" class="onec-error" role="alert">{{ detailError }} <button type="button" @click="loadDetail(selected)">Повторить</button></div>
        <p v-for="(warning, index) in detail?.warnings || []" :key="index" class="onec-detail-state" role="status">{{ warning.label }}: {{ warning.message }}</p>
        <h4 v-if="isEsf">A. Общий раздел</h4>
        <dl>
          <dt>Номер</dt><dd>{{ selectedDocument.number || '—' }}</dd>
          <template v-if="selectedDocument.incomingNumber"><dt>Входящий №</dt><dd>{{ selectedDocument.incomingNumber }}</dd></template>
          <dt>{{ isEsf ? 'Дата выписки' : 'Дата' }}</dt><dd>{{ date(selectedDocument.date) }}</dd>
          <template v-if="selectedDocument.incomingDate"><dt>Дата входящего</dt><dd>{{ date(selectedDocument.incomingDate) }}</dd></template>
          <template v-if="isEsf || selectedDocument.turnoverDate"><dt>Дата оборота</dt><dd>{{ date(selectedDocument.turnoverDate) }}</dd></template>
          <dt>Организация</dt><dd>{{ selectedDocument.organization || '—' }}</dd>
          <template v-if="!isEsf || selectedDocument.flow === 'outgoing'"><dt>{{ isEsf ? 'Получатель' : 'Контрагент' }}</dt><dd>{{ selectedDocument.party || '—' }}</dd></template>
          <template v-if="selectedDocument.amount !== null"><dt>Сумма</dt><dd>{{ amount(selectedDocument) }}</dd></template>
          <template v-if="flowLabel(selectedDocument)"><dt>Направление</dt><dd>{{ flowLabel(selectedDocument) }}</dd></template>
          <template v-if="selectedDocument.documentStatus"><dt>Статус</dt><dd>{{ selectedDocument.documentStatus }}</dd></template>
          <template v-if="esf?.kind"><dt>Вид ЭСФ</dt><dd>{{ esf.kind }}</dd></template>
          <template v-if="esf?.state"><dt>Состояние</dt><dd>{{ esf.state }}</dd></template>
          <template v-if="esf?.userStatus"><dt>Пользовательский статус</dt><dd>{{ esf.userStatus }}</dd></template>
          <dt>Проведён</dt><dd>{{ selectedDocument.posted ? 'Да' : 'Нет' }}</dd>
          <template v-if="isEsf || selectedDocument.registrationNumber"><dt>Регистрационный номер</dt><dd>{{ selectedDocument.registrationNumber || '—' }}</dd></template>
          <template v-for="field in esf?.related || []" :key="field.label"><dt>{{ field.label }}</dt><dd>{{ field.kind === 'date' ? date(field.value) : field.value }}</dd></template>
        </dl>
        <template v-if="esf?.suppliers.length">
          <h4>B. Поставщик</h4>
          <dl v-for="(supplier, index) in esf.suppliers" :key="index">
            <dt>Наименование</dt><dd>{{ supplier.name || '—' }}</dd>
            <dt>БИН/ИИН</dt><dd>{{ supplier.taxId || '—' }}</dd>
            <template v-if="supplier.address"><dt>Адрес</dt><dd>{{ supplier.address }}</dd></template>
            <template v-if="supplier.vatSeries || supplier.vatNumber"><dt>Свидетельство НДС</dt><dd>{{ [supplier.vatSeries, supplier.vatNumber].filter(Boolean).join(' / ') }}</dd></template>
            <template v-if="supplier.iban"><dt>ИИК</dt><dd>{{ supplier.iban }}</dd></template>
            <template v-if="supplier.bic"><dt>БИК</dt><dd>{{ supplier.bic }}</dd></template>
            <template v-if="supplier.bank"><dt>Банк</dt><dd>{{ supplier.bank }}</dd></template>
            <template v-if="supplier.additionalInformation"><dt>Дополнительные сведения</dt><dd class="onec-comment">{{ supplier.additionalInformation }}</dd></template>
          </dl>
        </template>
        <template v-if="esf?.shipping.length">
          <h4>D. Грузоотправитель и грузополучатель</h4>
          <dl><template v-for="field in esf.shipping" :key="field.label"><dt>{{ field.label }}</dt><dd>{{ field.value }}</dd></template></dl>
        </template>
        <section v-if="isEsf || selectedDocument.contractRef || selectedDocument.contractNumber || selectedDocument.contractName" class="onec-contract">
          <h4>{{ isEsf ? 'E. Договор поставки' : 'Договор' }}</h4>
          <dl>
            <dt>Номер договора</dt><dd>{{ selectedDocument.contractNumber || '—' }}</dd>
            <dt>Дата договора</dt><dd>{{ date(selectedDocument.contractDate) }}</dd>
            <template v-if="selectedDocument.contractName && !selectedDocument.contractNumber"><dt>Наименование</dt><dd>{{ selectedDocument.contractName }}</dd></template>
            <template v-for="field in esf?.supply || []" :key="field.label"><dt>{{ field.label }}</dt><dd>{{ field.kind === 'date' ? date(field.value) : field.value }}</dd></template>
          </dl>
        </section>
        <template v-if="esf?.government.length">
          <h4>F. Государственное учреждение</h4>
          <dl><template v-for="field in esf.government" :key="field.label"><dt>{{ field.label }}</dt><dd>{{ field.value }}</dd></template></dl>
        </template>
        <template v-if="esf?.items.length">
          <h4>G. Товары, работы и услуги</h4>
          <div class="onec-item-table" tabindex="0" role="region" aria-label="Товары, работы и услуги ЭСФ">
            <table><thead><tr><th scope="col">Наименование</th><th scope="col">Кол-во</th><th scope="col">Ед.</th><th scope="col">Цена</th><th scope="col">Без налогов</th><th scope="col">НДС</th><th scope="col">Сумма НДС</th><th scope="col">Всего</th></tr></thead>
              <tbody><tr v-for="(item, index) in esf.items" :key="index"><td>{{ item.name }}<span v-if="item.additionalInformation" class="onec-item-note">{{ item.additionalInformation }}</span></td><td>{{ number(item.quantity, 6) }}</td><td>{{ item.unit }}</td><td>{{ number(item.price, 6) }}</td><td>{{ number(item.net) }}</td><td>{{ item.vatRate }}</td><td>{{ number(item.vat) }}</td><td>{{ number(item.total) }}</td></tr></tbody>
            </table>
          </div>
        </template>
        <h4 v-if="isEsf">H. Дополнительные сведения</h4>
        <dl v-if="isEsf || selectedDocument.additionalInformation || selectedDocument.comment">
          <template v-if="isEsf || selectedDocument.additionalInformation"><dt>Дополнительные сведения</dt><dd class="onec-comment">{{ selectedDocument.additionalInformation || '—' }}</dd></template>
          <template v-if="isEsf || selectedDocument.comment"><dt>Комментарий</dt><dd class="onec-comment">{{ selectedDocument.comment || '—' }}</dd></template>
        </dl>
        <dl>
          <dt>Обновлено</dt><dd>{{ date(selectedDocument.syncedAt, true) }}</dd>
          <dt>Файл</dt><dd>{{ selectedDocument.pdf ? fileLabel(selectedDocument) : 'Штатный файл не выгружен' }}</dd>
        </dl>
        <button v-if="selectedDocument.pdf" type="button" class="onec-download" :disabled="!!downloading" @click="download(selectedDocument)"><UiIcon name="download" />{{ downloading === selectedDocument.id ? 'Скачивание…' : `Скачать ${fileLabel(selectedDocument)}` }}</button>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.onec-library { flex:1; display:flex; flex-direction:column; min-width:0; min-height:0; overflow:hidden; color:var(--color-text); font-size:13px; container-type:inline-size; }
.onec-library :is(button,input,select) { box-sizing:border-box; font-family:inherit; font-size:13px; font-weight:400; color:inherit; }
.onec-library button { cursor:pointer; border:0; border-radius:6px; background:transparent; padding:6px 8px; margin:0; box-shadow:none; }
.onec-library button:disabled { opacity:.5; cursor:default; }
.onec-library button:not(:disabled):hover { background:color-mix(in srgb,var(--color-text) 7%,transparent); }
.onec-library :is(button,input,select):focus { outline:none; box-shadow:none; }
.onec-library :is(button,input,select):focus-visible { outline:2px solid var(--color-primary); outline-offset:-2px; }
.onec-library .ui-icon { flex:none; width:18px; height:18px; }
.onec-groups { display:flex; align-items:center; gap:4px; overflow-x:auto; flex:none; padding:6px max(12px,var(--safe-area-right,0px)) 6px max(12px,var(--safe-area-left,0px)); border-bottom:1px solid var(--color-border); }
.onec-groups button { flex:none; white-space:nowrap; min-height:32px; }
.onec-groups button[aria-pressed=true] { color:var(--color-primary); background:color-mix(in srgb,var(--color-primary) 12%,transparent); }
.onec-groups span { margin-left:3px; font-variant-numeric:tabular-nums; font-size:11px; opacity:.8; }
.onec-filters { display:flex; align-items:center; flex-wrap:wrap; gap:6px; flex:none; padding:8px max(12px,var(--safe-area-right,0px)) 0 max(12px,var(--safe-area-left,0px)); }
.onec-filters select { flex:1 1 150px; min-width:0; max-width:100%; width:auto; height:32px; padding:4px 28px 4px 8px; border:1px solid var(--color-border); border-radius:6px; background-color:var(--color-background); }
.onec-date { display:flex; align-items:center; gap:5px; min-width:0; font-size:12px; }
.onec-date input { width:126px; min-width:0; height:32px; padding:4px 6px; border:1px solid var(--color-border); border-radius:6px; background:var(--color-background); }
.onec-sync { display:flex; align-items:center; justify-content:space-between; gap:8px; flex:none; padding:6px 12px; font-size:12px; }
.onec-sync > span { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.onec-sync button,.onec-download { display:inline-flex; align-items:center; justify-content:center; gap:6px; flex:none; }
.onec-error,.onec-errors { flex:none; margin:0 12px 8px; font-size:12px; }
.onec-error { color:var(--color-danger,#c64c4c); }
.onec-errors { max-height:160px; overflow:auto; }
.onec-errors summary { cursor:pointer; }
.onec-errors p { margin:6px 0; overflow-wrap:anywhere; }
.onec-content { display:flex; min-height:0; min-width:0; flex:1; overflow:hidden; border-top:1px solid var(--color-border); }
.onec-list { min-width:0; flex:1; overflow:auto; overscroll-behavior:contain; padding:4px max(12px,var(--safe-area-right,0px)) max(12px,var(--safe-bottom-controls,12px)) max(12px,var(--safe-area-left,0px)); scrollbar-gutter:stable; }
.onec-library .onec-row { display:grid; grid-template-columns:18px 76px minmax(0,1fr) max-content; width:100%; align-items:center; gap:8px; padding:8px 4px; border-bottom:1px solid var(--color-border); border-radius:0; text-align:left; min-height:48px; }
.onec-row.selected { background:color-mix(in srgb,var(--color-primary) 9%,transparent); }
.onec-row-date { font-size:12px; font-variant-numeric:tabular-nums; }
.onec-row-main,.onec-row-amount { display:flex; flex-direction:column; gap:3px; min-width:0; }
.onec-document-title,.onec-row-parties { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.onec-row-parties,.onec-row-amount > span { font-size:11px; color:color-mix(in srgb,var(--color-text) 75%,var(--color-background)); }
.onec-row-contract { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; }
.onec-row-amount { align-items:flex-end; font-variant-numeric:tabular-nums; white-space:nowrap; }
.onec-detail { flex:0 0 38%; min-width:220px; overflow:auto; border-left:1px solid var(--color-border); padding:8px max(12px,var(--safe-area-right,0px)) max(12px,var(--safe-bottom-controls,12px)) 12px; }
.onec-detail header { display:flex; gap:8px; align-items:flex-start; justify-content:space-between; }
.onec-detail h3 { margin:6px 0 12px; font-size:14px; font-weight:500; overflow-wrap:anywhere; }
.onec-library .onec-icon { display:grid; place-items:center; padding:6px; flex:none; width:32px; height:32px; }
.onec-detail dl { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.6fr); gap:10px 8px; margin:8px 0 16px; font-size:12px; }
.onec-detail dt { color:color-mix(in srgb,var(--color-text) 75%,var(--color-background)); }
.onec-detail dd { margin:0; overflow-wrap:anywhere; }
.onec-detail h4 { margin:18px 0 8px; font-size:13px; font-weight:500; }
.onec-detail-state { font-size:12px; margin:6px 0; overflow-wrap:anywhere; }
.onec-detail .onec-error { margin:6px 0; }
.onec-contract { border-top:1px solid var(--color-border); border-bottom:1px solid var(--color-border); }
.onec-item-table { max-width:100%; overflow:auto; overscroll-behavior:contain; scrollbar-gutter:stable; }
.onec-item-table:focus-visible { outline:2px solid var(--color-primary); outline-offset:-2px; }
.onec-item-table table { border-collapse:collapse; width:100%; font-size:12px; }
.onec-item-table :is(th,td) { padding:7px 8px; border-bottom:1px solid var(--color-border); text-align:right; vertical-align:top; white-space:nowrap; font-variant-numeric:tabular-nums; }
.onec-item-table th { font-weight:500; }
.onec-item-table :is(th,td):first-child { min-width:170px; max-width:320px; text-align:left; white-space:normal; overflow-wrap:anywhere; }
.onec-item-note { display:block; margin-top:4px; white-space:pre-wrap; }
.onec-comment { white-space:pre-wrap; }
.onec-library .onec-download { border:1px solid var(--color-border); width:100%; }
.onec-empty { margin:24px 0; text-align:center; font-size:13px; }
.onec-empty button { display:block; margin:12px auto 0; color:var(--color-primary); }
.onec-more { display:block; margin:10px auto !important; }
@container (max-width:700px) {
  .onec-content.has-detail .onec-list { display:none; }
  .onec-detail { flex:1; min-width:0; border-left:0; }
  .onec-filters select { flex-basis:calc(50% - 6px); }
}
@container (max-width:420px) {
  .onec-library .onec-row { grid-template-columns:66px minmax(0,1fr) max-content; gap:5px; }
  .onec-row > .ui-icon { display:none; }
  .onec-row-date { font-size:11px; }
  .onec-document-title { font-size:12px; }
  .onec-row-amount { font-size:12px; }
}
@media (pointer:coarse) {
  .onec-groups button,.onec-sync button,.onec-more,.onec-download,.onec-error button,.onec-empty button { min-height:44px; }
  .onec-library .onec-icon { width:44px; height:44px; }
  .onec-filters select,.onec-date input { min-height:40px; }
}
</style>

<script setup>
import { computed, ref, watch } from 'vue';
import draggable from 'vuedraggable';
import ConfirmationPopup from './ConfirmationPopup.vue';
import UiIcon from './UiIcon.vue';
import { useMainStore } from '@/stores/mainStore';
const store = useMainStore();
const rows = ref([]), dirty = ref(false), busy = ref(false), error = ref(''), saved = ref(false), newName = ref('');
const removing = ref(null);
async function remove() {
  const wallet=removing.value;
  if (!wallet || busy.value) return;
  busy.value=true; error.value='';
  try { await store.deleteEntity('accounts',wallet._id,false); rows.value=rows.value.filter(row=>row._id!==wallet._id); removing.value=null; }
  catch(e) { error.value=e.response?.data?.message || e.message; removing.value=null; }
  finally { busy.value=false; }
}
const canEdit = computed(() => store.canEdit);
const canDefault = computed(() => store.isWorkspaceOwner || store.isWorkspaceAdmin);
const balances = computed(() => new Map(store.currentAccountBalances.map(row => [String(row._id),row.balance])));
const money = value => Number(value || 0).toLocaleString('ru-RU',{ maximumFractionDigits:2 });
const regimes = [{value:'none',label:'Нет'},{value:'our',label:'ОУР'},{value:'simplified',label:'Упрощённый'}];
function reload() {
  rows.value = store.accounts.map(wallet => ({ _id:wallet._id, name:wallet.name, initialBalance:Number(wallet.initialBalance || 0), isExcluded:!!wallet.isExcluded, isCashRegister:!!wallet.isCashRegister, isDefaultForExpenses:!!wallet.isDefaultForExpenses, taxRegime:wallet.taxRegime || 'none', taxPercent:wallet.taxPercent ?? 0 }));
  dirty.value = false;
}
watch(() => store.accounts, () => { if (!dirty.value && !busy.value) reload(); }, {deep:true,immediate:true});
watch(() => store.user?.currentWorkspaceId, () => { newName.value=''; error.value=''; saved.value=false; reload(); });
function changed() { dirty.value=true; saved.value=false; }
async function save() {
  if (busy.value || !canEdit.value) return;
  const payload = rows.value.map((row,order) => ({ ...row, name:row.name.trim(), order, initialBalance:Number(row.initialBalance), taxPercent:row.taxRegime === 'none' ? 0 : Number(row.taxPercent), ...(!canDefault.value ? {isDefaultForExpenses:undefined} : {}) }));
  if (payload.some(row => !row.name || !Number.isFinite(row.initialBalance) || !Number.isFinite(row.taxPercent) || row.taxPercent<0 || row.taxPercent>100)) { error.value='Проверьте название, баланс и ставку налога.'; return; }
  busy.value=true; error.value='';
  try { await store.batchUpdateEntities('accounts',payload); dirty.value=false; saved.value=true; reload(); }
  catch(e) { error.value=e.response?.data?.message || e.message; }
  finally { busy.value=false; }
}
async function create() {
  if (!newName.value.trim() || busy.value || !canEdit.value) return;
  if (dirty.value) { await save(); if (dirty.value) return; }
  busy.value=true; error.value='';
  try { await store.addAccount({name:newName.value.trim()}); newName.value=''; reload(); }
  catch(e) { error.value=e.response?.data?.message || e.message; }
  finally { busy.value=false; }
}
defineExpose({triggerSave:save});
</script>
<template>
  <section class="wallet-editor">
    <form class="wallet-actions" @submit.prevent="create">
      <input v-model="newName" aria-label="Название нового кошелька" placeholder="Новый кошелёк" :disabled="busy || !canEdit" />
      <button type="submit" :disabled="busy || !canEdit || !newName.trim()">Добавить</button>
      <button type="button" class="wallet-save" :disabled="busy || !canEdit || !dirty" @click="save">{{busy ? 'Сохранение…' : 'Сохранить'}}</button>
      <span v-if="saved" role="status">Сохранено</span>
    </form>
    <p v-if="error" class="wallet-error" role="alert">{{error}}</p>
    <div class="wallet-scroll">
      <table class="wallet-table">
        <thead><tr><th aria-label="Порядок"></th><th>Кошелёк</th><th>Скрыт</th><th>Начальный баланс, ₸</th><th>Текущий баланс, ₸</th><th>По умолчанию</th><th>Тип</th><th>Налоговый режим</th><th>Ставка, %</th><th aria-label="Удаление"></th></tr></thead>
        <draggable v-model="rows" tag="tbody" item-key="_id" handle=".wallet-handle" :disabled="busy || !canEdit" @end="changed">
          <template #item="{element:row}"><tr :class="{'is-hidden':row.isExcluded}">
            <td><button type="button" class="wallet-handle ui-icon-button" aria-label="Изменить порядок кошелька" :disabled="busy || !canEdit">⠿</button></td>
            <td><input v-model="row.name" :aria-label="`Кошелёк: ${row.name}`" :disabled="busy || !canEdit" @input="changed" /></td>
            <td><input v-model="row.isExcluded" type="checkbox" :aria-label="`Скрыть: ${row.name}`" :disabled="busy || !canEdit" @change="changed" /></td>
            <td><input v-model="row.initialBalance" inputmode="decimal" type="number" step="0.01" :aria-label="`Начальный баланс: ${row.name}`" :disabled="busy || !canEdit" @input="changed" /></td>
            <td class="wallet-balance">{{money(balances.get(String(row._id)))}}</td>
            <td><input v-model="row.isDefaultForExpenses" type="checkbox" :aria-label="`По умолчанию: ${row.name}`" :disabled="busy || !canDefault || row.isExcluded || row.isCashRegister" @change="changed" /></td>
            <td><select v-model="row.isCashRegister" :aria-label="`Тип: ${row.name}`" :disabled="busy || !canEdit" @change="changed"><option :value="false">Безналичный</option><option :value="true">Наличный</option></select></td>
            <td><select v-model="row.taxRegime" :aria-label="`Налоговый режим: ${row.name}`" :disabled="busy || !canEdit" @change="changed"><option v-for="regime in regimes" :key="regime.value" :value="regime.value">{{regime.label}}</option></select></td>
            <td><input v-model="row.taxPercent" inputmode="decimal" type="number" min="0" max="100" step="0.01" :aria-label="`Ставка налога: ${row.name}`" :disabled="busy || !canEdit || row.taxRegime === 'none'" @input="changed" /></td>
            <td><button type="button" class="wallet-handle ui-icon-button" :aria-label="`Удалить кошелёк: ${row.name}`" :disabled="busy || !canEdit" @click="removing=row"><UiIcon name="trash" /></button></td>
          </tr></template>
        </draggable>
      </table>
    </div>
    <ConfirmationPopup v-if="removing" title="Удалить кошелёк?" :message="`Удалить «${removing.name}»? Операции сохранятся, связь с удалённым кошельком исчезнет.`" @close="!busy && (removing=null)" @confirm="remove" />
  </section>
</template>
<style scoped>
.wallet-editor{display:flex;flex-direction:column;min-height:0;gap:12px;color:var(--color-text);font-size:13px}
.wallet-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.wallet-actions>input{flex:1 1 180px;min-width:0}.wallet-actions>span{color:var(--color-primary);font-size:12px}
input:not([type=checkbox]),select,button:not(.wallet-handle){font:inherit;color:var(--color-text);border:1px solid var(--color-border);border-radius:6px;min-height:36px;background:var(--color-background);padding:6px 10px;box-sizing:border-box}
button{cursor:pointer}button:disabled{cursor:default;opacity:.5}.wallet-save{color:var(--color-primary)!important}.wallet-scroll{overflow:auto;min-height:0;overscroll-behavior:contain}.wallet-table{width:100%;border-collapse:collapse;white-space:nowrap}.wallet-table th{font-weight:400;color:var(--color-text-soft);text-align:left;font-size:12px}.wallet-table td,.wallet-table th{padding:6px;border-bottom:1px solid var(--color-border)}.wallet-table td:nth-child(2){min-width:200px}.wallet-table td:nth-child(4){min-width:145px}.wallet-table input:not([type=checkbox]),.wallet-table select{width:100%}.wallet-table td:nth-child(9){min-width:90px}.wallet-table input[type=checkbox]{accent-color:var(--color-primary);width:16px;height:16px}.wallet-handle{cursor:grab;background:transparent;border:0;color:var(--color-text-soft)}.wallet-balance{text-align:right;font-variant-numeric:tabular-nums}.is-hidden{color:var(--color-text-soft)}.wallet-error{color:var(--color-danger);margin:0}input:focus,select:focus{outline:none}input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}
</style>

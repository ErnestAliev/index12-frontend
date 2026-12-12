<script setup>
import {ref} from 'vue';
import {useMainStore} from '@/stores/mainStore';
import UiIcon from './UiIcon.vue';
import WalletListEditor from './WalletListEditor.vue';
import SubcategoryManager from './SubcategoryManager.vue';
import EntityListEditor from './EntityListEditor.vue';
const emit=defineEmits(['close']);
const store=useMainStore(), section=ref('accounts');
</script>
<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <section class="editor-modal" role="dialog" aria-modal="true" aria-label="Редактор кошельков">
      <header><h2>Редактор</h2><button type="button" class="ui-icon-button" aria-label="Закрыть" @click="emit('close')"><UiIcon name="close"/></button></header>
      <nav role="tablist" aria-label="Справочники"><button v-for="tab in [{id:'accounts',label:'Кошельки'},{id:'companies',label:'Организации'},{id:'subcategories',label:'Подкатегории'}]" :key="tab.id" role="tab" :aria-selected="section===tab.id" @click="section=tab.id">{{tab.label}}</button></nav>
      <div class="editor-body"><WalletListEditor v-if="section==='accounts'"/><SubcategoryManager v-else-if="section==='subcategories'"/><EntityListEditor v-else embedded :show-header="false" title="Организации" entity-type="companies" :items="store.companies" @save="items=>store.batchUpdateEntities('companies',items)"/></div>
    </section>
  </div>
</template>
<style scoped>
.modal-overlay{position:fixed;inset:0;z-index:3000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.65);padding:var(--safe-top-controls,12px) var(--safe-right-controls,12px) var(--safe-bottom-controls,12px) var(--safe-left-controls,12px);box-sizing:border-box}.editor-modal{display:flex;flex-direction:column;width:min(1200px,100%);max-height:90dvh;background:var(--color-background);color:var(--color-text);border:1px solid var(--color-border);border-radius:12px;min-height:0;overflow:hidden}header{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid var(--color-border)}h2{margin:0;font-size:16px;font-weight:500}header button{background:transparent;border:0;color:inherit}nav{display:flex;gap:8px;padding:8px 16px;overflow-x:auto}nav button{font:inherit;font-size:13px;color:var(--color-text-soft);background:transparent;border:0;padding:8px;white-space:nowrap;cursor:pointer}nav button[aria-selected=true]{color:var(--color-primary);border-bottom:1px solid currentColor}.editor-body{padding:8px 16px 16px;overflow:auto;min-height:0}button:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}@media(max-width:767px){.editor-modal{max-height:calc(100dvh - var(--safe-top-controls,12px) - var(--safe-bottom-controls,12px))}.editor-body{padding:8px}header,nav{padding-left:12px;padding-right:12px}}
</style>

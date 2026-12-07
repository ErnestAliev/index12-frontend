import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useCodexInboxStore = defineStore('codex-inbox', () => {
  const scope = ref(''), items = ref([]), openVersion = ref(0);
  function setScope(value) { if (scope.value !== value) { scope.value = value; items.value = []; } }
  function add(value) {
    setScope(value.scope);
    ++openVersion.value;
    const existing = items.value.find(row => row.kind === value.kind && row.sourceId === value.sourceId);
    if (existing) { existing.failed = false; existing.error = ''; return existing; }
    const item = { ...value, id:crypto.randomUUID(), failed:false, error:'' };
    items.value.push(item); return item;
  }
  function remove(id) { items.value = items.value.filter(row => row.id !== id); }
  function retry(id) { const item = items.value.find(row => row.id === id); if (item) { item.failed = false; item.error = ''; } }
  return { scope, items, openVersion, setScope, add, remove, retry };
});

<script setup>
defineProps({ sortMode: String, filterMode: String });
const emit = defineEmits(['sort', 'filter']);
const sorts = [{ value: 'default', label: 'По умолчанию' }, { value: 'desc', label: 'По убыванию' }, { value: 'asc', label: 'По возрастанию' }];
const filters = [{ value: 'all', label: 'Все' }, { value: 'nonZero', label: 'Скрыть 0' }, { value: 'positive', label: 'Только (+)' }, { value: 'negative', label: 'Только (-)' }];
function navigate(event) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const items = [...event.target.closest('.filter-dropdown-fixed').querySelectorAll('button')];
  const index = items.indexOf(document.activeElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  event.preventDefault(); event.stopPropagation(); items[next]?.focus({ preventScroll: true });
}
</script>
<template>
  <div class="filter-group" role="group" aria-label="Сортировка" @keydown="navigate">
    <div class="filter-group-title">Сортировка</div>
    <ul role="none"><li v-for="item in sorts" :key="item.value" :class="{ active: sortMode === item.value }" role="none"><button type="button" role="menuitemradio" :aria-checked="sortMode === item.value" @click="emit('sort', item.value)">{{ item.label }}</button></li></ul>
  </div>
  <div class="filter-group" role="group" aria-label="Фильтр" @keydown="navigate">
    <div class="filter-group-title">Фильтр</div>
    <ul role="none"><li v-for="item in filters" :key="item.value" :class="{ active: filterMode === item.value }" role="none"><button type="button" role="menuitemradio" :aria-checked="filterMode === item.value" @click="emit('filter', item.value)">{{ item.label }}</button></li></ul>
  </div>
</template>
<style scoped>
.filter-group li { padding:0; }
.filter-group button { display:flex; align-items:center; box-sizing:border-box; width:100%; min-height:33px; margin:0; padding:8px 12px; border:0; border-radius:0; background:transparent; color:inherit; text-align:left; font:inherit; font-size:13px; line-height:17px; cursor:pointer; }
.filter-group button:focus { outline:none; }
.filter-group button:focus-visible { outline:2px solid var(--color-primary); outline-offset:-2px; }
@media(pointer:coarse) { .filter-group button { min-height:44px; } }
</style>

<script setup>
import UiIcon from '@/components/UiIcon.vue';
import { ref, computed, onMounted, onBeforeUnmount, nextTick, useId, watch } from 'vue';
import { searchOptions } from '@/utils/selectSearch';
import { useOperationSearchFocus } from '@/composables/useOperationSearchFocus';

/**
 * * --- КОМПОНЕНТ: BaseSelect v4.5 - OWNER LABEL SUPPORT ---
 * * ВЕРСИЯ: 4.5
 * * ДАТА: 2025-12-14
 * * ИЗМЕНЕНИЯ:
 * 1. (UI) Добавлена поддержка `subLabel` для отображения владельца (компании/физлица) серым цветом.
 * 2. (CSS) Обновлена структура отображения выбранного элемента и опций списка.
 */

const props = defineProps({
  modelValue: { type: [String, Number, Object, Array], default: null },
  options: { type: Array, default: () => [] }, // { value, label, subLabel, rightText, tooltip, isSpecial, isHeader, isActionRow }
  placeholder: { type: String, default: 'Выберите...' },
  label: { type: String, default: '' }, 
  disabled: { type: Boolean, default: false },
  multiple: { type: Boolean, default: false },
  multipleOnDemand: { type: Boolean, default: false },
  closeOnSelect: { type: Boolean, default: false },
  searchable: { type: Boolean, default: false },
  mobileSearchFocus: { type: Boolean, default: true },
  hideSelectedLabel: { type: Boolean, default: false },
  allowCustom: { type: Boolean, default: false }
});

const emit = defineEmits(['update:modelValue', 'change']);

const isOpen = ref(false);
const choosingMultiple = ref(false);
watch(isOpen, open => {
  choosingMultiple.value = open && props.multipleOnDemand && Array.isArray(props.modelValue) && props.modelValue.length > 1;
}, { flush: 'sync' });
const containerRef = ref(null);
const searchRef = ref(null), query = ref(''), activeIndex = ref(-1), listId = useId(), keyboardFocus=ref(false);
const markKeyboard = event => { if(event.key==='Tab')keyboardFocus.value=true; };
const markPointer = event => { keyboardFocus.value=false; if(containerRef.value && !containerRef.value.contains(event.target))closeSearch(); };
const visibleOptions = computed(() => props.searchable ? searchOptions(props.options, query.value) : props.options);
const selectable = computed(() => visibleOptions.value.map((option,index)=>({option,index})).filter(({option})=>!option.isHeader && !option.isActionRow && !option.disabled));
let blurTimer;
const openSearch = () => { clearTimeout(blurTimer); if(props.disabled)return; if(!isOpen.value){ query.value=''; isOpen.value=true; } searchRef.value?.focus({preventScroll:true}); };
const searchInput = event => { query.value=event.target.value; isOpen.value=true; if(props.allowCustom)emit('update:modelValue',query.value); };
const closeSearch = () => { isOpen.value=false; query.value=''; activeIndex.value=-1; };
const finishSearch = () => { closeSearch(); searchRef.value?.blur(); };
const { pinned:searchPinned, returning:searchReturning, style:searchStyle } = useOperationSearchFocus(containerRef, isOpen, () => props.searchable && props.mobileSearchFocus);
const searchBlur = () => {
  if (!searchPinned.value) return;
  clearTimeout(blurTimer);
  blurTimer = setTimeout(() => {
    if (!containerRef.value?.contains(document.activeElement)) closeSearch();
  }, 180);
};
const move = direction => {
  if(!isOpen.value)openSearch();
  const values=selectable.value.map(row=>row.index), position=values.indexOf(activeIndex.value);
  activeIndex.value=values[position<0 ? (direction>0?0:values.length-1) : (position+direction+values.length)%values.length] ?? -1;
  nextTick(()=>containerRef.value?.querySelector(`[data-option-index="${activeIndex.value}"]`)?.scrollIntoView({block:'nearest'}));
};
const accept = () => { const option=visibleOptions.value[activeIndex.value] || selectable.value[0]?.option; if(option)selectOption(option); else if(props.allowCustom)closeSearch(); };
watch(query,()=>{activeIndex.value=isOpen.value ? (selectable.value[0]?.index ?? -1) : -1;});

const selectedOptions = computed(() => {
  if (props.multiple) {
    const vals = Array.isArray(props.modelValue) ? props.modelValue : [];
    return props.options.filter(o => vals.includes(o.value) && !o.isHeader && !o.isActionRow);
  }
  const single = props.options.find(o => o.value === props.modelValue && !o.isHeader && !o.isActionRow);
  return single ? [single] : [];
});

const displayText = computed(() => {
  if (!props.multiple) return selectedOptions.value[0]?.label || (props.allowCustom ? String(props.modelValue || '') : '');
  if (!selectedOptions.value.length) return '';
  if (selectedOptions.value.length <= 2) return selectedOptions.value.map(o => o.label).join(', ');
  return `${selectedOptions.value.length} выбрано`;
});

const toggle = () => {
  if (props.disabled) return;
  if(props.searchable){ if(isOpen.value){closeSearch();searchRef.value?.blur();}else openSearch(); return; }
  isOpen.value = !isOpen.value;
};

const focusChoiceTrigger = () => { if(keyboardFocus.value)nextTick(()=>containerRef.value?.querySelector('.select-trigger')?.focus()); };
const enableMultiple = () => { choosingMultiple.value=true; focusChoiceTrigger(); };
const finishMultiple = () => { closeSearch(); focusChoiceTrigger(); };
const choiceKeydown = event => {
  if(!props.multipleOnDemand || props.disabled || props.searchable)return;
  const actions={ArrowDown:()=>move(1),ArrowUp:()=>move(-1),Enter:()=>isOpen.value?accept():toggle(),Escape:closeSearch,' ':()=>isOpen.value?accept():toggle()};
  if(actions[event.key]){event.preventDefault();event.stopPropagation();actions[event.key]();}
};

const selectOption = (option) => {
  if (option.isHeader || option.isActionRow || option.disabled) return;
  if (props.multiple && props.multipleOnDemand && !choosingMultiple.value) {
    emit('update:modelValue', [option.value]);
    emit('change', [option.value]);
    closeSearch(); searchRef.value?.blur();
  } else if (props.multiple) {
    let current = Array.isArray(props.modelValue) ? [...props.modelValue] : [];
    if (option.isExclusive && !current.includes(option.value)) current = [];
    else if (!option.isExclusive) current = current.filter(value => !props.options.some(o => o.value === value && o.isExclusive));
    const idx = current.indexOf(option.value);
    if (idx !== -1) current.splice(idx, 1); else current.push(option.value);
    emit('update:modelValue', current);
    emit('change', current);
    if(props.closeOnSelect){closeSearch();searchRef.value?.blur();}
  } else {
    emit('update:modelValue', option.value);
    emit('change', option.value);
    isOpen.value = false;
    query.value = ''; searchRef.value?.blur();
  }
};

const close = (e) => {
  if (containerRef.value && !containerRef.value.contains(e.target)) {
    isOpen.value = false;
    query.value = '';
  }
};

onMounted(() => { document.addEventListener('click', close); document.addEventListener('keydown',markKeyboard);document.addEventListener('pointerdown',markPointer); });
onBeforeUnmount(() => { clearTimeout(blurTimer);document.removeEventListener('click', close);document.removeEventListener('keydown',markKeyboard);document.removeEventListener('pointerdown',markPointer); });
</script>

<template>
  <div class="base-select" ref="containerRef" :style="searchStyle" :class="{ 'is-open': isOpen, 'hide-selected-label': hideSelectedLabel, 'is-disabled': disabled, 'is-keyboard-focus':keyboardFocus, 'operation-search-mobile':searchable && mobileSearchFocus, 'operation-search-focus':searchPinned, 'operation-search-returning':searchReturning }">
    
    <!-- Триггер -->
    <div class="select-trigger" :tabindex="multipleOnDemand && !disabled ? 0 : undefined" :role="multipleOnDemand ? 'combobox' : undefined" :aria-label="multipleOnDemand ? label || placeholder : undefined" :aria-expanded="multipleOnDemand ? isOpen : undefined" :aria-disabled="multipleOnDemand ? disabled : undefined" :aria-controls="multipleOnDemand ? listId : undefined" :aria-activedescendant="multipleOnDemand && isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined" @click="toggle" @keydown="choiceKeydown">
      <div v-if="searchable" class="trigger-content searchable-content">
        <span v-if="!hideSelectedLabel && label && (isOpen || displayText)" class="small-label">{{ label }}</span>
        <div class="value-row">
          <input ref="searchRef" class="select-search-input" type="text" autocomplete="off" :value="isOpen ? query : displayText" :placeholder="isOpen ? 'Поиск…' : placeholder" :aria-label="label || placeholder" role="combobox" aria-autocomplete="list" :aria-expanded="isOpen" :aria-controls="listId" :aria-activedescendant="isOpen && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined" :disabled="disabled" @focus="openSearch" @blur="searchBlur" @click.stop="openSearch" @input="searchInput" @keydown.down.stop.prevent="move(1)" @keydown.up.stop.prevent="move(-1)" @keydown.enter.stop.prevent="accept" @keydown.esc.stop.prevent="finishSearch" @keydown.tab="closeSearch" />
          <span v-if="!isOpen && selectedOptions[0]?.subLabel" class="sub-text">{{ selectedOptions[0].subLabel }}</span>
          <span v-if="!isOpen && selectedOptions[0]?.rightText" class="right-text" :class="selectedOptions[0].rightTextClass">{{ selectedOptions[0].rightText }}</span>
        </div>
      </div>
      <div v-else class="trigger-content">
        
        <!-- СОСТОЯНИЕ 1: ЗНАЧЕНИЕ ВЫБРАНО -->
        <div v-if="selectedOptions.length && displayText" class="filled-state">
          <span v-if="!hideSelectedLabel" class="small-label">{{ label }}</span>
          <div class="value-row">
             <div class="text-group">
                 <span class="selected-text">{{ displayText }}</span>
                 <span v-if="!multiple && selectedOptions[0]?.subLabel" class="sub-text">{{ selectedOptions[0].subLabel }}</span>
             </div>
             <span v-if="!multiple && selectedOptions[0]?.rightText" class="right-text" :class="selectedOptions[0]?.rightTextClass">{{ selectedOptions[0].rightText }}</span>
          </div>
        </div>

        <!-- СОСТОЯНИЕ 2: ПУСТО (Плейсхолдер) -->
        <span v-else class="placeholder">{{ placeholder }}</span>
        
      </div>
      <UiIcon class="arrow" name="chevron-down" />
      <button v-if="searchPinned && isOpen" type="button" class="operation-search-done" @click.stop="finishSearch">Готово</button>
    </div>

    <!-- Список -->
    <transition name="fade">
      <ul v-if="isOpen" :id="listId" class="options-list" role="listbox" :aria-label="label || placeholder" :aria-multiselectable="multipleOnDemand ? choosingMultiple : undefined">
        <li v-if="multiple && multipleOnDemand && !choosingMultiple" class="selection-action selection-action-top" role="presentation">
          <button type="button" tabindex="0" @click.stop="enableMultiple">Выбрать несколько</button>
        </li>
        <li v-if="searchable && !selectable.length" class="select-empty" role="status">Ничего не найдено</li>
        <li 
          v-for="(option, index) in visibleOptions"
          :key="index"
          :id="`${listId}-${index}`" :data-option-index="index"
          :role="option.isHeader || option.isActionRow ? 'presentation' : 'option'"
          :aria-selected="option.isHeader || option.isActionRow ? undefined : multiple ? (Array.isArray(modelValue) && modelValue.includes(option.value)) : option.value === modelValue"
          class="list-item-wrapper"
          :class="{ 
             'is-header': option.isHeader, 
             'is-special': option.isSpecial,
             'is-action-row': option.isActionRow,
             'is-active': searchable && activeIndex === index,
             'is-selected': multiple ? (Array.isArray(modelValue) && modelValue.includes(option.value)) : option.value === modelValue
          }"
          :title="option.tooltip || ''"
          @click.stop="selectOption(option)"
        >
          <!-- 1. Заголовок группы -->
          <div v-if="option.isHeader" class="group-header">
            {{ option.label }}
          </div>

          <!-- 2. Слот для действий (Кнопки) -->
          <div v-else-if="option.isActionRow" class="action-row-container" @click.stop>
             <slot name="action-item" :option="option" :query="query"></slot>
          </div>

          <!-- 3. Обычная опция -->
          <div v-else class="option-row">
            <div class="option-left-group">
                <span class="option-label">{{ option.label }}</span>
                <!-- 🟢 subLabel в списке -->
                <span v-if="option.subLabel" class="option-sub">{{ option.subLabel }}</span>
            </div>
            <span v-if="option.rightText" class="option-right" :class="option.rightTextClass">{{ option.rightText }}</span>
            <UiIcon v-if="multipleOnDemand && choosingMultiple && Array.isArray(modelValue) && modelValue.includes(option.value)" class="selection-check" name="check" aria-hidden="true" />
          </div>
        </li>
        <li v-if="multiple && multipleOnDemand && choosingMultiple" class="selection-action" role="presentation">
          <button type="button" tabindex="0" @click.stop="finishMultiple"><UiIcon name="check" aria-hidden="true" />Готово</button>
        </li>
      </ul>
    </transition>
  </div>
</template>

<style scoped>
.base-select {
  position: relative;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  margin-bottom: 0; 
}

/* ТРИГГЕР */
.select-trigger {
  width: 100%;
  height: 54px; /* Дефолт для десктопа */
  padding: 0 14px;
  background: #FFFFFF;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.base-select.is-open .select-trigger {
  border-color: var(--focus-color, #1a1a1a);
  box-shadow: 0 0 0 1px var(--focus-shadow, rgba(26, 26, 26, 0.15));
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.trigger-content {
  flex-grow: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
}

.filled-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  height: 100%;
  padding-top: 4px;
}

.small-label {
  font-size: 11px;
  color: #999;
  line-height: 1.2;
  margin-bottom: 0px;
}

.value-row {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: baseline;
  overflow: hidden; /* Предотвращает вываливание */
}

/* Группа текста (Название + Компания) */
.text-group {
  display: flex;
  align-items: baseline;
  overflow: hidden;
  white-space: nowrap;
  flex-grow: 1;
  margin-right: 8px;
}

.selected-text {
  font-size: 15px;
  color: #1a1a1a;
  font-weight: 500;
  white-space: nowrap;
}

/* 🟢 Стиль для subLabel в триггере */
.sub-text {
  font-size: 13px;
  color: #999; /* Бледно-серый */
  font-weight: 400;
  margin-left: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.right-text {
  font-size: 13px;
  color: #999;
  flex-shrink: 0;
}

.right-text.is-negative,
.option-right.is-negative {
  color: var(--color-danger, #ff3b30);
  font-weight: 600;
}

.placeholder { 
  font-size: 15px;
  color: #aaa;
}

.arrow { 
  width: 16px; height: 16px; flex: none; align-self: center;
  font-size: 10px; 
  color: #666; 
  margin-left: 10px; 
  transition: transform 0.2s; 
}
.base-select.is-open .arrow { transform: rotate(180deg); }

/* СПИСОК */
.options-list {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border: 1px solid var(--focus-color, #1a1a1a);
  border-top: none;
  border-bottom-left-radius: 8px;
  border-bottom-right-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  z-index: 2000;
  max-height: 280px;
  overflow-y: auto;
  overscroll-behavior: contain;
  margin: 0;
  padding: 0;
  list-style: none;
}
.select-search-input{width:100%;height:22px!important;min-height:22px;min-width:0;flex:1;margin:0;padding:0!important;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0;background:transparent!important;color:inherit;font:inherit;line-height:22px;text-overflow:ellipsis}
.select-search-input::placeholder{color:var(--color-text-soft,#888)}
.searchable-content{color:var(--color-text,#1a1a1a)}
.searchable-content .value-row{align-items:center;gap:6px}
.select-empty{padding:12px 14px;font-size:13px;color:var(--color-text-soft,#888)}
.list-item-wrapper.is-active{background:var(--color-background-soft,#f0f0f0)}
.base-select.is-keyboard-focus .select-search-input:focus{outline:1px solid var(--color-primary,#598477)!important;outline-offset:2px}
@media(max-width:600px){.select-search-input{font-size:16px!important}}

.list-item-wrapper {
  padding: 12px 14px;
  cursor: pointer;
  font-size: 15px;
  color: #1a1a1a;
  transition: background-color 0.15s;
  border-bottom: 1px solid #f5f5f5;
}
.list-item-wrapper:last-child { border-bottom: none; }

/* Hover для обычных опций */
.list-item-wrapper:not(.is-header):not(.is-action-row):hover { background-color: #f2f2f2; }
.list-item-wrapper.is-selected { background-color: #e8e8e8; font-weight: 500; }

/* Стили заголовка */
.list-item-wrapper.is-header {
  background-color: #f9f9f9;
  color: #888;
  font-size: 11px;
  text-transform: uppercase;
  font-weight: 600;
  cursor: default;
  padding-top: 8px;
  padding-bottom: 8px;
  letter-spacing: 0.5px;
}

/* Стили Action Row (Контейнер для кнопок) */
.list-item-wrapper.is-action-row {
  padding: 0;
  cursor: default;
  background-color: #fff;
  border-top: 1px solid #eee;
  position: sticky;
  bottom: 0;
  z-index: 2010;
}

.option-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.selection-action { position: sticky; bottom: 0; z-index: 1; background: var(--color-background, #fff); border-top: 1px solid var(--color-border, #e0e0e0); }
.selection-action-top { top: 0; bottom: auto; border-top: 0; border-bottom: 1px solid var(--color-border, #e0e0e0); }
.selection-action button { display: flex; align-items: center; justify-content: flex-end; gap: 6px; width: 100%; min-height: 44px; margin: 0; padding: 8px 14px; border: 0; border-radius: 0; background: transparent; box-shadow: none; outline: none; color: var(--color-text, #1a1a1a); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; }
.selection-action button:hover { background: var(--color-background-mute, #f2f2f2); }
.base-select.is-keyboard-focus .selection-action button:focus-visible, .base-select.is-keyboard-focus .select-trigger:focus-visible { outline: 1px solid var(--color-primary, #598477); outline-offset: -3px; }
.selection-action svg, .selection-check { width: 16px; height: 16px; flex: none; }
.selection-check { margin-left: 8px; }

.option-left-group {
    display: flex;
    align-items: baseline;
    flex-grow: 1;
    overflow: hidden;
    white-space: nowrap;
    margin-right: 8px;
}

.option-label {
    color: #1a1a1a;
}

/* 🟢 Стиль для subLabel в списке */
.option-sub {
    font-size: 13px;
    color: #aaa;
    margin-left: 8px;
    font-weight: 400;
}

.option-right { text-align: right; font-size: 0.9em; color: #aaa; flex-shrink: 0; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; transform-origin: top; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: scaleY(0.95); }

/* 🟢 MOBILE OPTIMIZATION */
@media (max-width: 600px), (max-height: 900px) {
  .select-trigger {
    height: 38px; /* Уменьшаем высоту */
    padding: 0 10px;
  }
  .selected-text, .placeholder {
    font-size: 12px; /* Чуть меньше шрифт */
  }
  .sub-text {
      font-size: 11px; /* Чуть меньше сабтекст */
      margin-left: 6px;
  }
  .small-label {
    font-size: 10px;
    margin-bottom: -2px; /* Подтягиваем лейбл */
  }
  .filled-state {
    padding-top: 2px;
  }
  .list-item-wrapper {
    padding: 10px 12px; /* Уменьшаем отступы в списке */
    font-size: 14px;
  }
  .option-sub {
      font-size: 12px;
  }
}

.hide-selected-label .filled-state { padding-top: 0; }
</style>

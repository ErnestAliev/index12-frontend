import { unref as _unref, createCommentVNode as _createCommentVNode, toDisplayString as _toDisplayString, openBlock as _openBlock, createElementBlock as _createElementBlock, withModifiers as _withModifiers, withKeys as _withKeys, createElementVNode as _createElementVNode, normalizeClass as _normalizeClass, Fragment as _Fragment, createVNode as _createVNode, renderList as _renderList, renderSlot as _renderSlot, createBlock as _createBlock, createTextVNode as _createTextVNode, Transition as _Transition, withCtx as _withCtx, normalizeStyle as _normalizeStyle } from "vue"

const _hoisted_1 = ["tabindex", "role", "aria-label", "aria-expanded", "aria-disabled", "aria-controls", "aria-activedescendant"]
const _hoisted_2 = {
  key: 0,
  class: "trigger-content searchable-content"
}
const _hoisted_3 = {
  key: 0,
  class: "small-label"
}
const _hoisted_4 = { class: "value-row" }
const _hoisted_5 = ["value", "placeholder", "aria-label", "aria-expanded", "aria-controls", "aria-activedescendant", "disabled", "onKeydown"]
const _hoisted_6 = {
  key: 0,
  class: "sub-text"
}
const _hoisted_7 = {
  key: 1,
  class: "trigger-content"
}
const _hoisted_8 = {
  key: 0,
  class: "filled-state"
}
const _hoisted_9 = {
  key: 0,
  class: "small-label"
}
const _hoisted_10 = { class: "value-row" }
const _hoisted_11 = { class: "text-group" }
const _hoisted_12 = { class: "selected-text" }
const _hoisted_13 = {
  key: 0,
  class: "sub-text"
}
const _hoisted_14 = { class: "placeholder" }
const _hoisted_15 = ["id", "aria-label", "aria-multiselectable"]
const _hoisted_16 = {
  key: 0,
  class: "selection-action selection-action-top",
  role: "presentation"
}
const _hoisted_17 = {
  key: 1,
  class: "select-empty",
  role: "status"
}
const _hoisted_18 = ["id", "data-option-index", "role", "aria-selected", "title", "onClick"]
const _hoisted_19 = {
  key: 0,
  class: "group-header"
}
const _hoisted_20 = { class: "option-row" }
const _hoisted_21 = { class: "option-left-group" }
const _hoisted_22 = { class: "option-label" }
const _hoisted_23 = {
  key: 0,
  class: "option-sub"
}
const _hoisted_24 = {
  key: 2,
  class: "selection-action",
  role: "presentation"
}

import UiIcon from './UiIcon.js';
import { ref, computed, onMounted, onBeforeUnmount, nextTick, useId, watch } from 'vue';
import { searchOptions } from '@/utils/selectSearch';
import { useOperationSearchFocus } from './state.js';

/**
 * * --- КОМПОНЕНТ: BaseSelect v4.5 - OWNER LABEL SUPPORT ---
 * * ВЕРСИЯ: 4.5
 * * ДАТА: 2025-12-14
 * * ИЗМЕНЕНИЯ:
 * 1. (UI) Добавлена поддержка `subLabel` для отображения владельца (компании/физлица) серым цветом.
 * 2. (CSS) Обновлена структура отображения выбранного элемента и опций списка.
 */


const component = {
  __name: 'BaseSelect',
  props: {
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
},
  emits: ['update:modelValue', 'change'],
  setup(__props, { emit: __emit }) {

const props = __props;

const emit = __emit;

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

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["base-select", { 'is-open': isOpen.value, 'hide-selected-label': __props.hideSelectedLabel, 'is-disabled': __props.disabled, 'is-keyboard-focus':keyboardFocus.value, 'operation-search-mobile':__props.searchable && __props.mobileSearchFocus, 'operation-search-focus':_unref(searchPinned), 'operation-search-returning':_unref(searchReturning) }]),
    ref_key: "containerRef",
    ref: containerRef,
    style: _normalizeStyle(_unref(searchStyle))
  }, [
    _createCommentVNode(" Триггер "),
    _createElementVNode("div", {
      class: "select-trigger",
      tabindex: __props.multipleOnDemand && !__props.disabled ? 0 : undefined,
      role: __props.multipleOnDemand ? 'combobox' : undefined,
      "aria-label": __props.multipleOnDemand ? __props.label || __props.placeholder : undefined,
      "aria-expanded": __props.multipleOnDemand ? isOpen.value : undefined,
      "aria-disabled": __props.multipleOnDemand ? __props.disabled : undefined,
      "aria-controls": __props.multipleOnDemand ? _unref(listId) : undefined,
      "aria-activedescendant": __props.multipleOnDemand && isOpen.value && activeIndex.value >= 0 ? `${_unref(listId)}-${activeIndex.value}` : undefined,
      onClick: toggle,
      onKeydown: choiceKeydown
    }, [
      (__props.searchable)
        ? (_openBlock(), _createElementBlock("div", _hoisted_2, [
            (!__props.hideSelectedLabel && __props.label && (isOpen.value || displayText.value))
              ? (_openBlock(), _createElementBlock("span", _hoisted_3, _toDisplayString(__props.label), 1 /* TEXT */))
              : _createCommentVNode("v-if", true),
            _createElementVNode("div", _hoisted_4, [
              _createElementVNode("input", {
                ref_key: "searchRef",
                ref: searchRef,
                class: "select-search-input",
                type: "text",
                autocomplete: "off",
                value: isOpen.value ? query.value : displayText.value,
                placeholder: isOpen.value ? 'Поиск…' : __props.placeholder,
                "aria-label": __props.label || __props.placeholder,
                role: "combobox",
                "aria-autocomplete": "list",
                "aria-expanded": isOpen.value,
                "aria-controls": _unref(listId),
                "aria-activedescendant": isOpen.value && activeIndex.value >= 0 ? `${_unref(listId)}-${activeIndex.value}` : undefined,
                disabled: __props.disabled,
                onFocus: openSearch,
                onBlur: searchBlur,
                onClick: _withModifiers(openSearch, ["stop"]),
                onInput: searchInput,
                onKeydown: [
                  _cache[0] || (_cache[0] = _withKeys(_withModifiers($event => (move(1)), ["stop","prevent"]), ["down"])),
                  _cache[1] || (_cache[1] = _withKeys(_withModifiers($event => (move(-1)), ["stop","prevent"]), ["up"])),
                  _withKeys(_withModifiers(accept, ["stop","prevent"]), ["enter"]),
                  _withKeys(_withModifiers(finishSearch, ["stop","prevent"]), ["esc"]),
                  _withKeys(closeSearch, ["tab"])
                ]
              }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_5),
              (!isOpen.value && selectedOptions.value[0]?.subLabel)
                ? (_openBlock(), _createElementBlock("span", _hoisted_6, _toDisplayString(selectedOptions.value[0].subLabel), 1 /* TEXT */))
                : _createCommentVNode("v-if", true),
              (!isOpen.value && selectedOptions.value[0]?.rightText)
                ? (_openBlock(), _createElementBlock("span", {
                    key: 1,
                    class: _normalizeClass(["right-text", selectedOptions.value[0].rightTextClass])
                  }, _toDisplayString(selectedOptions.value[0].rightText), 3 /* TEXT, CLASS */))
                : _createCommentVNode("v-if", true)
            ])
          ]))
        : (_openBlock(), _createElementBlock("div", _hoisted_7, [
            _createCommentVNode(" СОСТОЯНИЕ 1: ЗНАЧЕНИЕ ВЫБРАНО "),
            (selectedOptions.value.length && displayText.value)
              ? (_openBlock(), _createElementBlock("div", _hoisted_8, [
                  (!__props.hideSelectedLabel)
                    ? (_openBlock(), _createElementBlock("span", _hoisted_9, _toDisplayString(__props.label), 1 /* TEXT */))
                    : _createCommentVNode("v-if", true),
                  _createElementVNode("div", _hoisted_10, [
                    _createElementVNode("div", _hoisted_11, [
                      _createElementVNode("span", _hoisted_12, _toDisplayString(displayText.value), 1 /* TEXT */),
                      (!__props.multiple && selectedOptions.value[0]?.subLabel)
                        ? (_openBlock(), _createElementBlock("span", _hoisted_13, _toDisplayString(selectedOptions.value[0].subLabel), 1 /* TEXT */))
                        : _createCommentVNode("v-if", true)
                    ]),
                    (!__props.multiple && selectedOptions.value[0]?.rightText)
                      ? (_openBlock(), _createElementBlock("span", {
                          key: 0,
                          class: _normalizeClass(["right-text", selectedOptions.value[0]?.rightTextClass])
                        }, _toDisplayString(selectedOptions.value[0].rightText), 3 /* TEXT, CLASS */))
                      : _createCommentVNode("v-if", true)
                  ])
                ]))
              : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                  _createCommentVNode(" СОСТОЯНИЕ 2: ПУСТО (Плейсхолдер) "),
                  _createElementVNode("span", _hoisted_14, _toDisplayString(__props.placeholder), 1 /* TEXT */)
                ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
          ])),
      _createVNode(UiIcon, {
        class: "arrow",
        name: "chevron-down"
      }),
      (_unref(searchPinned) && isOpen.value)
        ? (_openBlock(), _createElementBlock("button", {
            key: 2,
            type: "button",
            class: "operation-search-done",
            onClick: _withModifiers(finishSearch, ["stop"])
          }, "Готово"))
        : _createCommentVNode("v-if", true)
    ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_1),
    _createCommentVNode(" Список "),
    _createVNode(_Transition, { name: "fade" }, {
      default: _withCtx(() => [
        (isOpen.value)
          ? (_openBlock(), _createElementBlock("ul", {
              key: 0,
              id: _unref(listId),
              class: "options-list",
              role: "listbox",
              "aria-label": __props.label || __props.placeholder,
              "aria-multiselectable": __props.multipleOnDemand ? choosingMultiple.value : undefined
            }, [
              (__props.multiple && __props.multipleOnDemand && !choosingMultiple.value)
                ? (_openBlock(), _createElementBlock("li", _hoisted_16, [
                    _createElementVNode("button", {
                      type: "button",
                      tabindex: "0",
                      onClick: _withModifiers(enableMultiple, ["stop"])
                    }, "Выбрать несколько")
                  ]))
                : _createCommentVNode("v-if", true),
              (__props.searchable && !selectable.value.length)
                ? (_openBlock(), _createElementBlock("li", _hoisted_17, "Ничего не найдено"))
                : _createCommentVNode("v-if", true),
              (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(visibleOptions.value, (option, index) => {
                return (_openBlock(), _createElementBlock("li", {
                  key: index,
                  id: `${_unref(listId)}-${index}`,
                  "data-option-index": index,
                  role: option.isHeader || option.isActionRow ? 'presentation' : 'option',
                  "aria-selected": option.isHeader || option.isActionRow ? undefined : __props.multiple ? (Array.isArray(__props.modelValue) && __props.modelValue.includes(option.value)) : option.value === __props.modelValue,
                  class: _normalizeClass(["list-item-wrapper", { 
             'is-header': option.isHeader, 
             'is-special': option.isSpecial,
             'is-action-row': option.isActionRow,
             'is-active': __props.searchable && activeIndex.value === index,
             'is-selected': __props.multiple ? (Array.isArray(__props.modelValue) && __props.modelValue.includes(option.value)) : option.value === __props.modelValue
          }]),
                  title: option.tooltip || '',
                  onClick: _withModifiers($event => (selectOption(option)), ["stop"])
                }, [
                  _createCommentVNode(" 1. Заголовок группы "),
                  (option.isHeader)
                    ? (_openBlock(), _createElementBlock("div", _hoisted_19, _toDisplayString(option.label), 1 /* TEXT */))
                    : (option.isActionRow)
                      ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
                          _createCommentVNode(" 2. Слот для действий (Кнопки) "),
                          _createElementVNode("div", {
                            class: "action-row-container",
                            onClick: _cache[2] || (_cache[2] = _withModifiers(() => {}, ["stop"]))
                          }, [
                            _renderSlot(_ctx.$slots, "action-item", {
                              option: option,
                              query: query.value
                            })
                          ])
                        ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                      : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                          _createCommentVNode(" 3. Обычная опция "),
                          _createElementVNode("div", _hoisted_20, [
                            _createElementVNode("div", _hoisted_21, [
                              _createElementVNode("span", _hoisted_22, _toDisplayString(option.label), 1 /* TEXT */),
                              _createCommentVNode(" 🟢 subLabel в списке "),
                              (option.subLabel)
                                ? (_openBlock(), _createElementBlock("span", _hoisted_23, _toDisplayString(option.subLabel), 1 /* TEXT */))
                                : _createCommentVNode("v-if", true)
                            ]),
                            (option.rightText)
                              ? (_openBlock(), _createElementBlock("span", {
                                  key: 0,
                                  class: _normalizeClass(["option-right", option.rightTextClass])
                                }, _toDisplayString(option.rightText), 3 /* TEXT, CLASS */))
                              : _createCommentVNode("v-if", true),
                            (__props.multipleOnDemand && choosingMultiple.value && Array.isArray(__props.modelValue) && __props.modelValue.includes(option.value))
                              ? (_openBlock(), _createBlock(UiIcon, {
                                  key: 1,
                                  class: "selection-check",
                                  name: "check",
                                  "aria-hidden": "true"
                                }))
                              : _createCommentVNode("v-if", true)
                          ])
                        ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
                ], 10 /* CLASS, PROPS */, _hoisted_18))
              }), 128 /* KEYED_FRAGMENT */)),
              (__props.multiple && __props.multipleOnDemand && choosingMultiple.value)
                ? (_openBlock(), _createElementBlock("li", _hoisted_24, [
                    _createElementVNode("button", {
                      type: "button",
                      tabindex: "0",
                      onClick: _withModifiers(finishMultiple, ["stop"])
                    }, [
                      _createVNode(UiIcon, {
                        name: "check",
                        "aria-hidden": "true"
                      }),
                      _cache[3] || (_cache[3] = _createTextVNode("Готово", -1 /* CACHED */))
                    ])
                  ]))
                : _createCommentVNode("v-if", true)
            ], 8 /* PROPS */, _hoisted_15))
          : _createCommentVNode("v-if", true)
      ]),
      _: 3 /* FORWARDED */
    })
  ], 6 /* CLASS, STYLE */))
}
}

}
component.__scopeId="data-v-ixbaseselect";export default component;
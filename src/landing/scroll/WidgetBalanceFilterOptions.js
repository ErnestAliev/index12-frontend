import { createElementVNode as _createElementVNode, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, toDisplayString as _toDisplayString, normalizeClass as _normalizeClass } from "vue"

const _hoisted_1 = { role: "none" }
const _hoisted_2 = ["aria-checked", "onClick"]
const _hoisted_3 = { role: "none" }
const _hoisted_4 = ["aria-checked", "onClick"]


const component = {
  __name: 'WidgetBalanceFilterOptions',
  props: { sortMode: String, filterMode: String },
  emits: ['sort', 'filter'],
  setup(__props, { emit: __emit }) {


const emit = __emit;
const sorts = [{ value: 'default', label: 'По умолчанию' }, { value: 'desc', label: 'По убыванию' }, { value: 'asc', label: 'По возрастанию' }];
const filters = [{ value: 'all', label: 'Все' }, { value: 'nonZero', label: 'Скрыть 0' }, { value: 'positive', label: 'Только (+)' }, { value: 'negative', label: 'Только (-)' }];
function navigate(event) {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const items = [...event.target.closest('.filter-dropdown-fixed').querySelectorAll('button')];
  const index = items.indexOf(document.activeElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  event.preventDefault(); event.stopPropagation(); items[next]?.focus({ preventScroll: true });
}

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock(_Fragment, null, [
    _createElementVNode("div", {
      class: "filter-group",
      role: "group",
      "aria-label": "Сортировка",
      onKeydown: navigate
    }, [
      _cache[0] || (_cache[0] = _createElementVNode("div", { class: "filter-group-title" }, "Сортировка", -1 /* CACHED */)),
      _createElementVNode("ul", _hoisted_1, [
        (_openBlock(), _createElementBlock(_Fragment, null, _renderList(sorts, (item) => {
          return _createElementVNode("li", {
            key: item.value,
            class: _normalizeClass({ active: __props.sortMode === item.value }),
            role: "none"
          }, [
            _createElementVNode("button", {
              type: "button",
              role: "menuitemradio",
              "aria-checked": __props.sortMode === item.value,
              onClick: $event => (emit('sort', item.value))
            }, _toDisplayString(item.label), 9 /* TEXT, PROPS */, _hoisted_2)
          ], 2 /* CLASS */)
        }), 64 /* STABLE_FRAGMENT */))
      ])
    ], 32 /* NEED_HYDRATION */),
    _createElementVNode("div", {
      class: "filter-group",
      role: "group",
      "aria-label": "Фильтр",
      onKeydown: navigate
    }, [
      _cache[1] || (_cache[1] = _createElementVNode("div", { class: "filter-group-title" }, "Фильтр", -1 /* CACHED */)),
      _createElementVNode("ul", _hoisted_3, [
        (_openBlock(), _createElementBlock(_Fragment, null, _renderList(filters, (item) => {
          return _createElementVNode("li", {
            key: item.value,
            class: _normalizeClass({ active: __props.filterMode === item.value }),
            role: "none"
          }, [
            _createElementVNode("button", {
              type: "button",
              role: "menuitemradio",
              "aria-checked": __props.filterMode === item.value,
              onClick: $event => (emit('filter', item.value))
            }, _toDisplayString(item.label), 9 /* TEXT, PROPS */, _hoisted_4)
          ], 2 /* CLASS */)
        }), 64 /* STABLE_FRAGMENT */))
      ])
    ], 32 /* NEED_HYDRATION */)
  ], 64 /* STABLE_FRAGMENT */))
}
}

}
component.__scopeId="data-v-ixwidgetbalancefilteroptions";export default component;
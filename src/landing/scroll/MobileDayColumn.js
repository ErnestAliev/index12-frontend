import { toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createCommentVNode as _createCommentVNode, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, createBlock as _createBlock, normalizeClass as _normalizeClass } from "vue"

const _hoisted_1 = { class: "day-header" }
const _hoisted_2 = { class: "day-body" }

import { computed } from 'vue';

import { useMainStore } from './state.js';
import MobileHourCell from './MobileHourCell.js';


const component = {
  __name: 'MobileDayColumn',
  props: {
  date: { type: Date, required: true },
  isToday: { type: Boolean, default: false },
  dateKey: { type: String, required: true }
},
  emits: ['show-menu', 'edit-operation', 'drop-operation'],
  setup(__props, { emit: __emit }) {

const props = __props;

// 🟢 FIX: Добавлен 'drop-operation' в emits
const emit = __emit;
const mainStore = useMainStore();

const operations = computed(() => mainStore.getOperationsForDay(props.dateKey));

const phantoms = computed(() => {
  return mainStore.getPhantomOperations(props.dateKey);
});

const cells = computed(() => {
  const cellArray = [];
  const ops = operations.value;
  const phants = phantoms.value;
  for (let i = 0; i < 32; i++) { // 🟢 UPDATED: 24 -> 32 rows to match desktop
    const realOp = ops.find(op => op.cellIndex === i);
    cellArray.push({
      id: i,
      operation: realOp || phants.find(op => op.cellIndex === i) || null
    });
  }
  return cellArray;
});

const headerDate = computed(() => {
  return props.date.toLocaleString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
});

// This enables queries like "ближайший доход/расход".

const handleShowMenu = (payload) => {
    emit('show-menu', { ...payload, date: props.date });
};

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["mobile-day-col", { today: __props.isToday }])
  }, [
    _createElementVNode("div", _hoisted_1, _toDisplayString(headerDate.value), 1 /* TEXT */),
    _createElementVNode("div", _hoisted_2, [
      _createCommentVNode(" 🟢 FIX: Пробрасываем @drop-operation наверх "),
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(cells.value, (cell) => {
        return (_openBlock(), _createBlock(MobileHourCell, {
          key: cell.id,
          operation: cell.operation,
          "date-key": __props.dateKey,
          "cell-index": cell.id,
          onEditOperation: _cache[0] || (_cache[0] = (operation) => emit('edit-operation', operation)),
          onShowMenu: handleShowMenu,
          onDropOperation: _cache[1] || (_cache[1] = (payload) => emit('drop-operation', payload))
        }, null, 8 /* PROPS */, ["operation", "date-key", "cell-index"]))
      }), 128 /* KEYED_FRAGMENT */))
    ])
  ], 2 /* CLASS */))
}
}

}
component.__scopeId="data-v-ixmobiledaycolumn";export default component;
import { toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, createBlock as _createBlock, normalizeClass as _normalizeClass } from "vue"

const _hoisted_1 = ["data-date-key"]
const _hoisted_2 = { class: "column-header" }
const _hoisted_3 = { class: "column-body" }

import { computed } from 'vue';
import { useMainStore } from './state.js';
import HourCell from './HourCell.js';

/**
 * * --- МЕТКА ВЕРСИИ: v1.5-TRUE-TIME-FIX ---
 * * ВЕРСИЯ: 1.5
 * * ДАТА: 2025-12-12
 * * ИЗМЕНЕНИЯ:
 * 1. onDrop: Внедрена логика "Истинного времени".
 * - Для колонки "СЕГОДНЯ" используется new Date() (Сейчас), чтобы избежать рассинхрона с сервером (Слепая зона).
 * - Для остальных дней остается 12:00 (Полдень) для защиты от часовых поясов.
 */


const component = {
  __name: 'DayColumn',
  props: {
  date: { type: Date, required: true },
  isToday: { type: Boolean, default: false },
  isTomorrow: { type: Boolean, default: false },
  dateKey: { type: String, required: true },
  columnCount: { type: Number, default: 12 }, // Number of visible columns
  compactAmounts: { type: Boolean, default: false },
  selectedOperationIds: { type: Array, default: () => [] },
  selectionModeActive: { type: Boolean, default: false }
},
  emits: ['edit-operation', 'add-operation', 'drop-operation'],
  setup(__props, { emit: __emit }) {

const props = __props;

const emit = __emit;

const mainStore = useMainStore();

const operations = computed(() => mainStore.getOperationsForDay(props.dateKey));

// Get phantom operations for hidden excluded accounts
const phantoms = computed(() => {
  return mainStore.getPhantomOperations(props.dateKey);
});

// without relying on any expanded/collapsed widget UI.

const cells = computed(() => {
  const cellArray = [];
  const ops = operations.value;
  const phants = phantoms.value;

  for (let i = 0; i < 32; i++) { // 🟢 UPDATED: 28 -> 32 rows
    // First check for real operation
    const realOp = ops.find(op => op.cellIndex === i);
    
    // If no real operation, check for phantom
    const phantomOp = realOp ? null : phants.find(ph => ph.cellIndex === i);
    
    cellArray.push({
      id: i,
      operation: realOp || phantomOp || null
    });
  }
  return cellArray;
});

const formattedDate = computed(() => {
  // For 21+ columns, show only day number to save space
  if (props.columnCount >= 21) {
    return props.date.getDate();
  }
  
  // Default format: "пн янв 27"
  return props.date.toLocaleString('ru-RU', {
    weekday: 'short', month: 'short', day: 'numeric'
  });
});

const onEdit = (operation) => {
  emit('edit-operation', operation);
};

const onAdd = (event, cellIndex) => {
  emit('add-operation', event, cellIndex);
};

// =================================================================
// --- 🔴 ИСПРАВЛЕНИЕ: onDrop (TRUE TIME LOGIC) ---
// =================================================================
const onDrop = (dropDataFromHourCell) => {
  // dropDataFromHourCell = { operation, toCellIndex }

  let targetDate;

  if (props.isToday) {
      // 🟢 FIX: Если это колонка СЕГОДНЯ -> используем текущее системное время (new Date()).
      // Это гарантирует, что для сервера операция происходит "сейчас" (или чуть в прошлом),
      // и она будет корректно включена в расчет текущего баланса (Snapshot).
      // Это устраняет "дерганье" виджетов в утренние часы.
      targetDate = new Date();
  } else {
      // 🟢 STANDART: Если это ВЧЕРА или ЗАВТРА -> используем 12:00 (Полдень).
      // Это защита от смены даты на предыдущий/следующий день из-за конвертации часовых поясов (UTC).
      targetDate = new Date(props.date);
      targetDate.setHours(12, 0, 0, 0);
  }

  emit('drop-operation', {
    ...dropDataFromHourCell,
    toDateKey: props.dateKey,
    targetDate: targetDate // Передаем точное вычисленное время
  });
};

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["day-column", { 'today': __props.isToday, 'tomorrow': __props.isTomorrow, 'compact-amounts': __props.compactAmounts }]),
    "data-date-key": props.dateKey
  }, [
    _createElementVNode("div", _hoisted_2, _toDisplayString(formattedDate.value), 1 /* TEXT */),
    _createElementVNode("div", _hoisted_3, [
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(cells.value, (cell) => {
        return (_openBlock(), _createBlock(HourCell, {
          key: cell.id,
          operation: cell.operation,
          dateKey: props.dateKey,
          cellIndex: cell.id,
          "column-count": props.columnCount,
          "day-date": props.date,
          "selected-operation-ids": props.selectedOperationIds,
          "selection-mode-active": props.selectionModeActive,
          onEditOperation: onEdit,
          onAddOperation: onAdd,
          onDropOperation: onDrop
        }, null, 8 /* PROPS */, ["operation", "dateKey", "cellIndex", "column-count", "day-date", "selected-operation-ids", "selection-mode-active"]))
      }), 128 /* KEYED_FRAGMENT */))
    ])
  ], 10 /* CLASS, PROPS */, _hoisted_1))
}
}

}
component.__scopeId="data-v-ixdaycolumn";export default component;
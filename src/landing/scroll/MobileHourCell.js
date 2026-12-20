import { createCommentVNode as _createCommentVNode, createElementVNode as _createElementVNode, toDisplayString as _toDisplayString, openBlock as _openBlock, createElementBlock as _createElementBlock, unref as _unref, Fragment as _Fragment, createTextVNode as _createTextVNode, withModifiers as _withModifiers, withKeys as _withKeys, normalizeClass as _normalizeClass } from "vue"

const _hoisted_1 = ["data-date-key", "data-cell-index"]
const _hoisted_2 = {
  key: 0,
  class: "op-chip phantom"
}
const _hoisted_3 = { class: "desc" }
const _hoisted_4 = ["title", "tabindex", "aria-disabled", "aria-label"]
const _hoisted_5 = ["title"]
const _hoisted_6 = {
  key: 1,
  class: "op-chip-marker op-chip-marker--owner-edit",
  title: "Операция изменена владельцем",
  "aria-hidden": "true"
}
const _hoisted_7 = { class: "amt" }
const _hoisted_8 = { class: "amount-full" }
const _hoisted_9 = { class: "amount-short" }
const _hoisted_10 = { class: "desc" }
const _hoisted_11 = { class: "amt" }
const _hoisted_12 = { class: "amount-full" }
const _hoisted_13 = { class: "amount-short" }
const _hoisted_14 = { class: "desc" }
const _hoisted_15 = { class: "amt" }
const _hoisted_16 = { class: "amount-full" }
const _hoisted_17 = { class: "amount-short" }
const _hoisted_18 = { class: "amt" }
const _hoisted_19 = { class: "amount-full" }
const _hoisted_20 = { class: "amount-short" }
const _hoisted_21 = { class: "amt" }
const _hoisted_22 = { class: "amount-full" }
const _hoisted_23 = { class: "amount-short" }
const _hoisted_24 = { class: "amt" }
const _hoisted_25 = { class: "amount-full" }
const _hoisted_26 = { class: "amount-short" }
const _hoisted_27 = { class: "desc" }

import { transferLabels, isSystemWithdrawal } from '@/utils/transferLabels.js';
import { computed, ref, onBeforeUnmount } from 'vue';
import { formatNumber, formatShortNumber } from '@/utils/formatters.js';
import { useMainStore } from './state.js';
import { usePermissions } from './state.js';

/**
 * * --- МЕТКА ВЕРСИИ: v3.4 - HIDE EXCLUDED MOBILE ---
 * * ВЕРСИЯ: 3.4
 * * ДАТА: 2025-12-10
 * * ИЗМЕНЕНИЯ:
 * 1. (LOGIC) Добавлена проверка isOpVisible. Теперь операции по скрытым счетам не отображаются в мобильной версии,
 * если выключена настройка "Показывать скрытые".
 */


const component = {
  __name: 'MobileHourCell',
  props: {
  operation: { type: Object, default: null },
  dateKey: { type: String, required: true },
  cellIndex: { type: Number, required: true }
},
  emits: ['edit-operation', 'add-operation', 'drop-operation', 'show-menu'],
  setup(__props, { emit: __emit }) {

const props = __props;

const emit = __emit;
const mainStore = useMainStore();
const permissions = usePermissions();
const visibilityMode = computed(() => mainStore.accountVisibilityMode);
const isPhantom = computed(() => props.operation?.isPhantom === true);
const canInteract = computed(() => {
    const op = props.operation;
    if (!op) return true;
    if (op.isPhantom) return false;
    return permissions.canEditOperation(op);
});

const isPersonalTransferWithdrawal = (op) => isSystemWithdrawal(op);

/* --- ЛОГИКА ТИПОВ ОПЕРАЦИЙ (Без изменений) --- */
const isTransferOp = computed(() => {
  const op = props.operation;
  if (!op) return false;
  if (isPersonalTransferWithdrawal(op)) return true;
  if (op.isWithdrawal) return false;
  if (op.type?.toLowerCase?.() === 'transfer') return true;
  if (op.isTransfer === true) return true;
  if (op.transferGroupId) return true;
  const cat = op.categoryId?.name?.toLowerCase?.() || '';
  return cat === 'перевод' || cat === 'transfer';
});

const isRetailClient = computed(() => {
    const op = props.operation;
    if (!op) return false;
    const indId = op.counterpartyIndividualId?._id || op.counterpartyIndividualId;
    return indId && indId === mainStore.retailIndividualId;
});

// 🟢 1. Получаем список ID исключенных счетов (Logic copied from HourCell)
const excludedAccountIds = computed(() => {
    const mode = visibilityMode.value;
    if (mode === 'all') return new Set();
    
    const ids = new Set();
    mainStore.accounts.forEach(a => {
        if (mode === 'none') { ids.add(a._id); return; }
        if (mode === 'open' && a.isExcluded) ids.add(a._id);
        if (mode === 'hidden' && !a.isExcluded) ids.add(a._id);
    });
    return ids;
});

// 🟢 2. Видимость текущей операции
const isOpVisible = computed(() => {
    const op = props.operation;
    if (!op) return false;
    if (op.isPhantom) return true;
    
    // Если включен режим «Все» - всегда true
    if (visibilityMode.value === 'all') return true;

    // Проверяем счет операции
    if (op.accountId) {
        const aId = typeof op.accountId === 'object' ? op.accountId._id : op.accountId;
        if (excludedAccountIds.value.has(aId)) return false;
    }
    return true;
});

const isClosedDealOp = computed(() => {
    const op = props.operation;
    if (!op) return false;
    if (op.type === 'income' && op.isClosed === true) return true;
    return false;
});


const isWorkActOp = computed(() => {
    const op = props.operation;
    return op && op.isWorkAct === true; 
});

const isTechnicalOp = computed(() => {
    const op = props.operation;
    if (isWorkActOp.value) return false;
    return op && op.type === 'expense' && !op.accountId && !op.isWithdrawal; 
});

const isWithdrawalOp = computed(() => !!props.operation && props.operation.isWithdrawal && !isPersonalTransferWithdrawal(props.operation));
const isCreditIncomeOp = computed(() => mainStore._isCreditIncome(props.operation));
const isRetailWriteOffOp = computed(() => mainStore._isRetailWriteOff(props.operation));

// Отображаемая сумма для доходов с учетом взаимозачетов
const displayAmount = computed(() => {
    const op = props.operation;
    if (!op || op.amount === undefined || op.amount === null) return null;
    const amt = Number(op.amount);
    if (!Number.isFinite(amt)) return null;
    if (op.type === 'income') {
        const offsets = mainStore.allOperationsFlat.filter(o => o.offsetIncomeId && mainStore._idsMatch(o.offsetIncomeId, op._id || op.id));
        const offsetTotal = offsets.reduce((s, o) => s + Math.abs(Number(o.amount) || 0), 0);
        return amt - offsetTotal;
    }
    return amt;
});
const transferRoute = computed(() => transferLabels(props.operation, mainStore).routeLabel);

const resolveCategoryNameForChip = (value) => {
  if (!value) return '';
  const rawId = typeof value === 'object' ? value._id : value;
  const fromStore = mainStore.categories.find((item) => String(item?._id || '') === String(rawId || ''));
  if (fromStore?.name) return fromStore.name;
  if (typeof value === 'object' && value.name && value.name !== '...') return value.name;
  return '';
};

const getPrimaryCategoryValueForChip = (op) => {
  if (!op) return null;
  if (op.offsetIncomeId) return op.categoryId;
  if (resolveCategoryNameForChip(op.categoryId)) return op.categoryId;
  const categoryItems = Array.isArray(op.categoryIds) ? op.categoryIds.filter(Boolean) : [];
  if (!categoryItems.length) return op.categoryId;
  const resolvedCategory = [...categoryItems].reverse().find((item) => resolveCategoryNameForChip(item));
  return resolvedCategory || op.categoryId || categoryItems[categoryItems.length - 1];
};

const chipLabel = computed(() => {
  const op = props.operation;
  if (!op) return '';
  if (isClosedDealOp.value) {
      if (isRetailClient.value) return resolveCategoryNameForChip(getPrimaryCategoryValueForChip(op)) || 'Выручка';
      return 'Сделка закрыта'; 
  }
  if (isWorkActOp.value) return 'Отработано';
  if (isTechnicalOp.value) return op.description || 'Техническая';
  const categoryName = resolveCategoryNameForChip(getPrimaryCategoryValueForChip(op)) || 'Без категории';
  const childName = mainStore.getOperationSubcategoryName(op);
  const label = childName ? `${categoryName} → ${childName}` : categoryName;
  const party = op.counterpartyCompanyId?.name || op.counterpartyIndividualId?.name || '';
  return op.purchaseGroupId ? `${label} / ${op.type === 'expense' ? 'Кому' : 'От'}: ${party}` : label;
});

const showCheckmark = computed(() => {
    if (!isClosedDealOp.value) return false;
    if (isRetailClient.value) return false; 
    return true;
});

const showManagerMarker = computed(() => {
    const op = props.operation;
    if (!op || isPhantom.value || !isOpVisible.value) return false;
    return mainStore.isWorkspaceOwner === true && (op.createdByRole === 'manager' || op.updatedByRole === 'manager');
});

const showOwnerEditedMarker = computed(() => {
    const op = props.operation;
    if (!op || isPhantom.value || !isOpVisible.value) return false;
    return mainStore.isWorkspaceOwner !== true && op.updatedByRole === 'admin';
});

const phantomLabel = computed(() => {
    if (!isPhantom.value) return '';
    return props.operation?.phantomKind === 'restricted' ? 'Нет доступа' : 'Скрытый счет';
});

// Клик по пустой ячейке -> Меню
const onAddClick = (event) => {
    emit('show-menu', { 
        dateKey: props.dateKey, 
        cellIndex: props.cellIndex,
        event: event // Передаем событие для координат
    });
};

// A short tap opens the operation; only a long press starts a drag.
const onEditClick = () => {
    if (!canInteract.value || Date.now() < suppressClickUntil) return;
    if (props.operation) emit('edit-operation', props.operation);
};

/* --- DRAG & DROP LOGIC --- */
const touchState = ref({ active: false, clone: null, offsetX: 0, offsetY: 0 });
let holdTimer = null;
let touchOrigin = null;
let suppressClickUntil = 0;
const clearHold = () => { clearTimeout(holdTimer); holdTimer = null; };
const cleanupDrag = () => {
    clearHold();
    touchState.value.clone?.remove();
    if (touchOrigin?.target) touchOrigin.target.style.opacity = '';
    touchState.value = { active: false, clone: null, offsetX: 0, offsetY: 0 };
    touchOrigin = null;
};
onBeforeUnmount(cleanupDrag);

const onTouchStart = (e) => {
    cleanupDrag();
    if (!props.operation || !canInteract.value || e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchOrigin = { x: touch.clientX, y: touch.clientY, target: e.currentTarget };
    holdTimer = setTimeout(() => {
        if (!touchOrigin) return;
        const target = touchOrigin.target;
        const rect = target.getBoundingClientRect();
        // Создаем визуальный клон
        const clone = target.cloneNode(true);
        clone.style.position = 'fixed';
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        clone.style.zIndex = '9999';
        clone.style.opacity = '0.9';
        clone.style.pointerEvents = 'none'; // Чтобы события проходили сквозь клон
        clone.style.boxShadow = '0 10px 20px rgba(0,0,0,0.5)';
        clone.style.transform = 'scale(1.05)';
        clone.classList.add('dragging-clone');
    
        document.body.appendChild(clone);
    
        touchState.value = {
            active: true,
            clone: clone,
            offsetX: touch.clientX - rect.left,
            offsetY: touch.clientY - rect.top
        };
    
        // Делаем оригинал полупрозрачным
        target.style.opacity = '0.3';
    }, 350);
};

const onTouchMove = (e) => {
    if (e.touches.length !== 1) { cleanupDrag(); return; }
    const touch = e.touches[0];
    if (!touchState.value.active) {
        if (touchOrigin && Math.hypot(touch.clientX - touchOrigin.x, touch.clientY - touchOrigin.y) > 8) {
            clearHold();
            touchOrigin = null;
            suppressClickUntil = Date.now() + 500;
        }
        return;
    }
    
    // Блокируем скролл страницы только если мы реально тащим элемент
    if (e.cancelable) e.preventDefault();
    
    const clone = touchState.value.clone;
    if (clone) {
        clone.style.left = `${touch.clientX - touchState.value.offsetX}px`;
        clone.style.top = `${touch.clientY - touchState.value.offsetY}px`;
    }
};

const onTouchEnd = (e) => {
    clearHold();
    if (!touchState.value.active) { touchOrigin = null; return; }
    suppressClickUntil = Date.now() + 500;
    if (e.cancelable) e.preventDefault();
    const touch = e.changedTouches[0];
    
    // Удаляем клон
    if (touchState.value.clone) {
        document.body.removeChild(touchState.value.clone);
    }
    
    const originalEl = e.currentTarget;
    
    // 🟢 ВАЖНО: Временно скрываем исходный элемент, чтобы elementFromPoint "пробил" его
    // и увидел ячейку под ним (если мы уронили его на то же место или рядом)
    const prevDisplay = originalEl.style.display;
    originalEl.style.display = 'none';
    
    // Ищем элемент под пальцем
    const targetEl = document.elementFromPoint(touch.clientX, touch.clientY);
    
    // Восстанавливаем исходный элемент
    originalEl.style.display = prevDisplay;
    originalEl.style.opacity = '1';
    
    cleanupDrag();
    
    // Ищем ячейку (.hour-cell)
    const cellEl = targetEl?.closest('.hour-cell');
    
    if (cellEl) {
        const toDateKey = cellEl.getAttribute('data-date-key');
        const toCellIndex = parseInt(cellEl.getAttribute('data-cell-index'));
        
        if (toDateKey && !isNaN(toCellIndex)) {
            emit('drop-operation', {
                operation: props.operation,
                toDateKey: toDateKey,
                toCellIndex: toCellIndex
            });
        }
    }
};

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: "mobile-cell hour-cell",
    "data-date-key": __props.dateKey,
    "data-cell-index": __props.cellIndex
  }, [
    _createCommentVNode(" 🟢 FIX: Добавлено условие isOpVisible для скрытия "),
    (isPhantom.value)
      ? (_openBlock(), _createElementBlock("div", _hoisted_2, [
          _cache[4] || (_cache[4] = _createElementVNode("span", { class: "amt" }, "Занято", -1 /* CACHED */)),
          _createElementVNode("span", _hoisted_3, _toDisplayString(phantomLabel.value), 1 /* TEXT */)
        ]))
      : (__props.operation && isOpVisible.value)
        ? (_openBlock(), _createElementBlock("div", {
            key: 1,
            class: _normalizeClass(["op-chip", { 
         transfer: isTransferOp.value, 
         income: __props.operation.type==='income' && !isWithdrawalOp.value && !isCreditIncomeOp.value && !isClosedDealOp.value, 
         expense: __props.operation.type==='expense' && !isWithdrawalOp.value && !isTechnicalOp.value && !isTransferOp.value,
         'closed-deal': isClosedDealOp.value,
         'work-act': isWorkActOp.value,
         technical: isTechnicalOp.value,
         withdrawal: isWithdrawalOp.value,
         writeoff: isRetailWriteOffOp.value,
         'credit-income': isCreditIncomeOp.value,
         'no-permission': !canInteract.value
      }]),
            title: `${_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))} ₸ · ${isTransferOp.value ? transferRoute.value : chipLabel.value}`,
            role: "button",
            tabindex: canInteract.value ? 0 : -1,
            "aria-disabled": !canInteract.value,
            "aria-label": `Открыть ${isTransferOp.value ? 'перевод' : __props.operation.type === 'income' ? 'доход' : 'расход'}: ${_unref(formatNumber)(Math.abs(__props.operation.amount))}`,
            onClick: _cache[0] || (_cache[0] = _withModifiers($event => (onEditClick($event)), ["stop"])),
            onKeydown: [
              _cache[1] || (_cache[1] = _withKeys(_withModifiers($event => (onEditClick($event)), ["stop","prevent"]), ["enter"])),
              _cache[2] || (_cache[2] = _withKeys(_withModifiers($event => (onEditClick($event)), ["stop","prevent"]), ["space"]))
            ],
            onTouchstart: onTouchStart,
            onTouchmove: onTouchMove,
            onTouchend: onTouchEnd,
            onTouchcancel: cleanupDrag
          }, [
            (showManagerMarker.value)
              ? (_openBlock(), _createElementBlock("span", {
                  key: 0,
                  class: "op-chip-marker",
                  title: __props.operation.updatedByRole === 'manager' ? 'Операция изменена менеджером' : 'Операция создана менеджером',
                  "aria-hidden": "true"
                }, null, 8 /* PROPS */, _hoisted_5))
              : (showOwnerEditedMarker.value)
                ? (_openBlock(), _createElementBlock("span", _hoisted_6))
                : _createCommentVNode("v-if", true),
            (isTransferOp.value)
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                  _createElementVNode("span", _hoisted_7, [
                    _createElementVNode("span", _hoisted_8, _toDisplayString(_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */),
                    _createElementVNode("span", _hoisted_9, _toDisplayString(_unref(formatShortNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */)
                  ]),
                  _createElementVNode("span", _hoisted_10, _toDisplayString(transferRoute.value), 1 /* TEXT */)
                ], 64 /* STABLE_FRAGMENT */))
              : (isWithdrawalOp.value)
                ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                    _createElementVNode("span", _hoisted_11, [
                      _cache[5] || (_cache[5] = _createTextVNode("- ", -1 /* CACHED */)),
                      _createElementVNode("span", _hoisted_12, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                      _createElementVNode("span", _hoisted_13, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                    ]),
                    _createElementVNode("span", _hoisted_14, _toDisplayString(__props.operation.destination || 'Вывод'), 1 /* TEXT */)
                  ], 64 /* STABLE_FRAGMENT */))
                : (isRetailWriteOffOp.value)
                  ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
                      _createElementVNode("span", _hoisted_15, [
                        _cache[6] || (_cache[6] = _createTextVNode("- ", -1 /* CACHED */)),
                        _createElementVNode("span", _hoisted_16, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                        _createElementVNode("span", _hoisted_17, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                      ]),
                      _cache[7] || (_cache[7] = _createElementVNode("span", { class: "desc" }, "Списание", -1 /* CACHED */))
                    ], 64 /* STABLE_FRAGMENT */))
                  : (isWorkActOp.value)
                    ? (_openBlock(), _createElementBlock(_Fragment, { key: 5 }, [
                        _createElementVNode("span", _hoisted_18, [
                          _cache[8] || (_cache[8] = _createTextVNode("✓ ", -1 /* CACHED */)),
                          _createElementVNode("span", _hoisted_19, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                          _createElementVNode("span", _hoisted_20, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                        ]),
                        _cache[9] || (_cache[9] = _createElementVNode("span", { class: "desc" }, "Отработано", -1 /* CACHED */))
                      ], 64 /* STABLE_FRAGMENT */))
                    : (isCreditIncomeOp.value)
                      ? (_openBlock(), _createElementBlock(_Fragment, { key: 6 }, [
                          _createElementVNode("span", _hoisted_21, [
                            _cache[10] || (_cache[10] = _createTextVNode("+ ", -1 /* CACHED */)),
                            _createElementVNode("span", _hoisted_22, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_23, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                          ]),
                          _cache[11] || (_cache[11] = _createElementVNode("span", { class: "desc" }, "Кредит", -1 /* CACHED */))
                        ], 64 /* STABLE_FRAGMENT */))
                      : (_openBlock(), _createElementBlock(_Fragment, { key: 7 }, [
                          _createElementVNode("span", _hoisted_24, [
                            _createTextVNode(_toDisplayString(showCheckmark.value ? '✓ ' : '') + _toDisplayString(__props.operation.type === 'income' ? '+' : '-') + " ", 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_25, _toDisplayString(_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_26, _toDisplayString(_unref(formatShortNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */)
                          ]),
                          _createElementVNode("span", _hoisted_27, _toDisplayString(chipLabel.value), 1 /* TEXT */)
                        ], 64 /* STABLE_FRAGMENT */))
          ], 42 /* CLASS, PROPS, NEED_HYDRATION */, _hoisted_4))
        : (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
            _createCommentVNode(" Пустая ячейка с обработчиком клика "),
            _createElementVNode("div", {
              class: "empty-slot",
              onClick: _cache[3] || (_cache[3] = _withModifiers($event => (onAddClick($event)), ["stop"]))
            })
          ], 2112 /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */))
  ], 8 /* PROPS */, _hoisted_1))
}
}

}
component.__scopeId="data-v-ixmobilehourcell";export default component;
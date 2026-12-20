import { createElementVNode as _createElementVNode, toDisplayString as _toDisplayString, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, unref as _unref, Fragment as _Fragment, createTextVNode as _createTextVNode, withModifiers as _withModifiers, normalizeClass as _normalizeClass, renderList as _renderList } from "vue"

const _hoisted_1 = ["data-date-key", "data-cell-index"]
const _hoisted_2 = { class: "op-meta" }
const _hoisted_3 = ["data-operation-id", "title", "draggable"]
const _hoisted_4 = ["title"]
const _hoisted_5 = {
  key: 1,
  class: "operation-chip-marker operation-chip-marker--owner-edit",
  title: "Операция изменена владельцем",
  "aria-hidden": "true"
}
const _hoisted_6 = { class: "op-amount" }
const _hoisted_7 = { class: "amount-full" }
const _hoisted_8 = { class: "amount-short" }
const _hoisted_9 = { class: "op-meta" }
const _hoisted_10 = { class: "op-amount" }
const _hoisted_11 = { class: "amount-full" }
const _hoisted_12 = { class: "amount-short" }
const _hoisted_13 = { class: "op-meta" }
const _hoisted_14 = { class: "op-amount" }
const _hoisted_15 = { class: "amount-full" }
const _hoisted_16 = { class: "amount-short" }
const _hoisted_17 = { class: "op-meta" }
const _hoisted_18 = { class: "op-amount" }
const _hoisted_19 = { class: "amount-full" }
const _hoisted_20 = { class: "amount-short" }
const _hoisted_21 = { class: "op-meta" }
const _hoisted_22 = { class: "op-amount" }
const _hoisted_23 = { class: "amount-full" }
const _hoisted_24 = { class: "amount-short" }
const _hoisted_25 = { class: "op-amount" }
const _hoisted_26 = { class: "amount-full" }
const _hoisted_27 = { class: "amount-short" }
const _hoisted_28 = { class: "op-meta" }
const _hoisted_29 = {
  key: 3,
  class: "op-tooltip op-tooltip--phantom",
  role: "tooltip",
  "aria-hidden": "true"
}
const _hoisted_30 = { class: "op-tooltip-row" }
const _hoisted_31 = { class: "op-tooltip-value" }
const _hoisted_32 = {
  key: 4,
  class: "op-tooltip",
  role: "tooltip",
  "aria-hidden": "true"
}
const _hoisted_33 = { class: "op-tooltip-label" }

import { transferLabels, isSystemWithdrawal } from '@/utils/transferLabels.js';
import { computed, ref } from 'vue';
import { formatNumber, formatShortNumber } from '@/utils/formatters.js';
import { useMainStore } from './state.js';
import { useChatTransfer } from './state.js';
import { usePermissions } from './state.js';

/**
 * * --- МЕТКА ВЕРСИИ: v3.3 - HIDE EXCLUDED ACCOUNTS ---
 * * ВЕРСИЯ: 3.3
 * * ДАТА: 2025-12-10
 * * ИЗМЕНЕНИЯ:
 * 1. (LOGIC) Добавлена проверка isOpVisible. Теперь операции по скрытым счетам не отображаются,
 * если выключена настройка "Показывать скрытые" (includeExcludedInTotal).
 */

const TOOLTIP_EMPTY = '—';

const component = {
  __name: 'HourCell',
  props: {
  operation: { type: Object, default: null },
  dateKey: { type: String, required: true },
  cellIndex: { type: Number, required: true },
  columnCount: { type: Number, default: 11 },
  dayDate: { type: Date, default: null },
  selectedOperationIds: { type: Array, default: () => [] },
  selectionModeActive: { type: Boolean, default: false }
},
  emits: ['edit-operation', 'add-operation', 'drop-operation'],
  setup(__props, { emit: __emit }) {

const props = __props;

const emit = __emit;
const isDragOver = ref(false);
const mainStore = useMainStore();
const permissions = usePermissions();
const chatTransfer = useChatTransfer('timeline');
const visibilityMode = computed(() => mainStore.accountVisibilityMode);
let activeDragPreviewEl = null;

// 🟢 Permission Check - can user interact with this operation?
const canInteract = computed(() => {
    const op = props.operation;
    if (!op) return true; // Empty cell, можно кликнуть для создания
    if (op.isPhantom) return false; // Phantom всегда заблокирован
    
    // Check if user can edit this specific operation
    return permissions.canEditOperation(op);
});

const isPersonalTransferWithdrawal = (op) => isSystemWithdrawal(op);

/* UI-детектор перевода */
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

// Проверка на розничного клиента
const isRetailClient = computed(() => {
    const op = props.operation;
    if (!op) return false;
    const indId = op.counterpartyIndividualId?._id || op.counterpartyIndividualId;
    return indId && indId === mainStore.retailIndividualId;
});

// 🟢 1. Получаем список ID исключенных счетов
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
    
    // Если включен режим «Все» - всегда true
    if (visibilityMode.value === 'all') return true;

    // Проверяем счет операции
    if (op.accountId) {
        const aId = typeof op.accountId === 'object' ? op.accountId._id : op.accountId;
        if (excludedAccountIds.value.has(aId)) return false;
    }
    return true;
});

// 🟢 Phantom Detection - операция на скрытом счете
const isPhantom = computed(() => {
    return props.operation?.isPhantom === true;
});

// 🟢 4. Детектор ОТКРЫТОЙ предоплаты / Сделки / Транша (Оранжевый)

const isWorkActOp = computed(() => {
    const op = props.operation;
    return op && op.isWorkAct === true; 
});

const isTechnicalOp = computed(() => {
    const op = props.operation;
    // Акты выполненных работ - отдельная категория
    if (isWorkActOp.value) return false;
    // Остальные технические операции (без счета, не акт, не вывод)
    return op && op.type === 'expense' && !op.accountId && !op.isWithdrawal; 
});

const isWithdrawalOp = computed(() => !!props.operation && props.operation.isWithdrawal && !isPersonalTransferWithdrawal(props.operation));
const isCreditIncomeOp = computed(() => mainStore._isCreditIncome(props.operation));

const transferRoute = computed(() => transferLabels(props.operation, mainStore).routeLabel);

// 🟢 Хелпер для очистки текста от суммы
const cleanDescription = (desc) => {
    if (!desc) return '';
    const cleaned = desc.replace(/^[\d\s]+\s/, '').trim();
    return cleaned || desc;
};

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

  if (isWorkActOp.value) return 'Отработано';
  
  if (isTechnicalOp.value) return op.description || 'Техническая операция';
  
  const categoryName = resolveCategoryNameForChip(getPrimaryCategoryValueForChip(op)) || 'Без категории';
  const childName = mainStore.getOperationSubcategoryName(op);
  const label = childName ? `${categoryName} → ${childName}` : categoryName;
  const party = op.counterpartyCompanyId?.name || op.counterpartyIndividualId?.name || '';
  return op.purchaseGroupId ? `${label} / ${op.type === 'expense' ? 'Кому' : 'От'}: ${party}` : label;
});

// Отображаемая сумма с учетом взаимозачетов (для доходов)
const getDisplayAmount = (op) => {
  if (!op || op.amount === undefined || op.amount === null) return null;
  const amt = Number(op.amount);
  if (!Number.isFinite(amt)) return null;

  if (op.type === 'income') {
    const offsets = mainStore.allOperationsFlat.filter(
      (o) => o.offsetIncomeId && mainStore._idsMatch(o.offsetIncomeId, op._id || op.id)
    );
    const offsetTotal = offsets.reduce((s, o) => s + Math.abs(Number(o.amount) || 0), 0);
    return amt - offsetTotal;
  }
  return amt;
};

const displayAmount = computed(() => getDisplayAmount(props.operation));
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

const showOperationTooltip = computed(() => props.columnCount === 21 || props.columnCount >= 28);
const isCompactChipMode = computed(() => showOperationTooltip.value);

const normalizeId = (value) => {
  if (!value) return null;
  if (typeof value === 'object') {
    if (value._id) return String(value._id);
    if (value.id) return String(value.id);
    return null;
  }
  return String(value);
};

const resolveEntityName = (value, list) => {
  if (!value) return TOOLTIP_EMPTY;
  if (typeof value === 'string') {
    const fromList = Array.isArray(list)
      ? list.find((item) => normalizeId(item) === value || normalizeId(item?._id) === value || normalizeId(item?.id) === value)
      : null;
    return fromList?.name || value;
  }
  if (typeof value === 'object') {
    if (value.name) return value.name;
    const id = normalizeId(value);
    if (!id || !Array.isArray(list)) return TOOLTIP_EMPTY;
    const fromList = list.find((item) => normalizeId(item?._id) === id || normalizeId(item?.id) === id || normalizeId(item) === id);
    return fromList?.name || TOOLTIP_EMPTY;
  }
  return TOOLTIP_EMPTY;
};

const resolveManyNames = (items, list) => {
  if (!Array.isArray(items) || !items.length) return TOOLTIP_EMPTY;
  const names = items
    .map((item) => resolveEntityName(item, list))
    .filter((name) => name && name !== TOOLTIP_EMPTY);
  return names.length ? names.join(', ') : TOOLTIP_EMPTY;
};

const tooltipDate = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  const dateCandidate = op.date || props.dayDate;
  if (!dateCandidate) return TOOLTIP_EMPTY;
  const dt = new Date(dateCandidate);
  return Number.isNaN(dt.getTime()) ? TOOLTIP_EMPTY : dt.toLocaleDateString('ru-RU');
});

const tooltipAmount = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  const absValue = Math.abs(Number(displayAmount.value ?? op.amount));
  if (!Number.isFinite(absValue)) return TOOLTIP_EMPTY;
  const prefix = isTransferOp.value ? '' : ((isWithdrawalOp.value || op.type === 'expense') ? '- ' : '+ ');
  return `${prefix}${formatNumber(absValue)} ₸`;
});

const tooltipAccount = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  const mainAccount = resolveEntityName(op.accountId, mainStore.accounts);
  if (!isTransferOp.value) return mainAccount;
  const from = resolveEntityName(op.fromAccountId, mainStore.accounts);
  const to = resolveEntityName(op.toAccountId, mainStore.accounts);
  if (from !== TOOLTIP_EMPTY && to !== TOOLTIP_EMPTY) return `${from} -> ${to}`;
  if (from !== TOOLTIP_EMPTY) return from;
  if (to !== TOOLTIP_EMPTY) return to;
  return mainAccount;
});

const tooltipContractor = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  if (op.counterpartyCompanyId) return resolveEntityName(op.counterpartyCompanyId, mainStore.companies);
  if (op.contractorId) return resolveEntityName(op.contractorId, mainStore.contractors);
  if (op.counterpartyIndividualId) return resolveEntityName(op.counterpartyIndividualId, mainStore.individuals);
  return TOOLTIP_EMPTY;
});

const tooltipProject = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  if (op.projectScope === 'all') return 'Все проекты — единый платёж без распределения';
  const projectItems = Array.isArray(op.projectIds) && op.projectIds.length
    ? op.projectIds
    : (op.projectId ? [op.projectId] : []);
  return resolveManyNames(projectItems, mainStore.projects);
});

const tooltipCategory = computed(() => {
  const op = props.operation;
  if (!op) return TOOLTIP_EMPTY;
  const categoryItems = Array.isArray(op.categoryIds) && op.categoryIds.length
    ? op.categoryIds
    : (op.categoryId ? [op.categoryId] : []);
  return resolveManyNames(categoryItems, mainStore.categories);
});

const operationTooltipRows = computed(() => {
  if (!showOperationTooltip.value || !props.operation || !isOpVisible.value) return [];
  return [
    { label: 'Дата', value: tooltipDate.value },
    { label: 'Сумма', value: tooltipAmount.value },
    { label: 'Кошелёк', value: tooltipAccount.value },
    { label: 'Контрагент', value: tooltipContractor.value },
    { label: 'Проект', value: tooltipProject.value },
    { label: 'Категория', value: tooltipCategory.value },
    ...(props.operation?.comment?[{label:'Комментарий',value:props.operation.comment}]:[]),
    { label: 'Подкатегория', value: mainStore.getOperationSubcategoryName(props.operation) || 'Без подкатегории' }
  ];
});

const hasOperationTooltip = computed(() => operationTooltipRows.value.length > 0);
const phantomChipTitle = computed(() => {
  if (!isPhantom.value) return '';
  return props.operation?.phantomKind === 'restricted' ? 'Нет доступа' : 'Скрытый кошелёк';
});
const phantomTooltipText = computed(() => {
  if (!showOperationTooltip.value || !isPhantom.value) return '';
  return props.operation?.phantomKind === 'restricted'
    ? 'Ячейка занята операцией без доступа для менеджера'
    : 'Ячейка занята операцией на скрытом счете';
});
const tooltipAmountTone = computed(() => {
  const op = props.operation;
  if (!op) return '';
  if (isTransferOp.value) return 'transfer';
  if (isWithdrawalOp.value) return 'withdrawal';
  if (op.type === 'income') return 'income';
  if (op.type === 'expense' || isWithdrawalOp.value) return 'expense';
  return '';
});

const isSelected = computed(() => {
  const opId = props.operation?._id;
  if (!opId || isPhantom.value) return false;
  return props.selectedOperationIds.map((item) => String(item)).includes(String(opId));
});

const isOperationHovered = ref(false);
const isPhantomHovered = ref(false);

const onOperationMouseEnter = () => { if (hasOperationTooltip.value) isOperationHovered.value = true; };
const onOperationMouseLeave = () => { isOperationHovered.value = false; };
const onPhantomMouseEnter = () => { if (phantomTooltipText.value) isPhantomHovered.value = true; };
const onPhantomMouseLeave = () => { isPhantomHovered.value = false; };
const getTooltipValueClass = (rowLabel) => {
  if (rowLabel !== 'Сумма') return '';
  return tooltipAmountTone.value ? `op-tooltip-value--${tooltipAmountTone.value}` : '';
};

const cleanupDragArtifacts = () => {
  if (activeDragPreviewEl?.parentNode) {
    activeDragPreviewEl.parentNode.removeChild(activeDragPreviewEl);
  }
  activeDragPreviewEl = null;

  if (typeof document !== 'undefined') {
    document.querySelectorAll('.operation-chip.drag-group-member').forEach((node) => {
      node.classList.remove('drag-group-member');
    });
  }
};

const markDraggedGroupMembers = (operationIds) => {
  if (typeof document === 'undefined') return;
  const targetIds = new Set((Array.isArray(operationIds) ? operationIds : []).map((item) => String(item)));
  document.querySelectorAll('.operation-chip[data-operation-id]').forEach((node) => {
    const opId = String(node.dataset.operationId || '');
    if (targetIds.has(opId)) {
      node.classList.add('drag-group-member');
    }
  });
};

const buildGroupDragPreview = (operationIds) => {
  if (typeof document === 'undefined') return null;

  const ids = Array.from(new Set((Array.isArray(operationIds) ? operationIds : []).map((item) => String(item))));
  if (ids.length <= 1) return null;

  const sourceNodes = Array.from(document.querySelectorAll('.operation-chip[data-operation-id]'))
    .filter((node) => ids.includes(String(node.dataset.operationId || '')))
    .slice(0, 4);

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '99999';
  container.style.width = '280px';
  container.style.paddingTop = `${Math.max(0, sourceNodes.length - 1) * 10}px`;
  container.style.fontFamily = 'inherit';

  sourceNodes.forEach((node, index) => {
    const clone = node.cloneNode(true);
    clone.classList.remove('selected', 'drag-group-member');
    clone.style.width = '280px';
    clone.style.maxWidth = '280px';
    clone.style.boxSizing = 'border-box';
    clone.style.position = 'absolute';
    clone.style.left = '0';
    clone.style.top = `${index * 10}px`;
    clone.style.opacity = String(Math.max(0.56, 1 - (index * 0.14)));
    clone.style.transform = `translate(${index * 6}px, ${index * 2}px)`;
    clone.style.boxShadow = '0 10px 24px rgba(0,0,0,0.22)';
    container.appendChild(clone);
  });

  const badge = document.createElement('div');
  badge.textContent = ids.length > 1 ? `${ids.length} операций` : '1 операция';
  badge.style.position = 'absolute';
  badge.style.right = '-8px';
  badge.style.top = '-10px';
  badge.style.padding = '4px 10px';
  badge.style.borderRadius = '999px';
  badge.style.background = '#2d7ff9';
  badge.style.color = '#ffffff';
  badge.style.fontSize = '12px';
  badge.style.fontWeight = '700';
  badge.style.boxShadow = '0 6px 18px rgba(45,127,249,0.35)';
  container.appendChild(badge);

  document.body.appendChild(container);
  activeDragPreviewEl = container;
  return container;
};

const onAddClick = (event) => {
  if (props.selectionModeActive) return;
  emit('add-operation', event, props.cellIndex);
};

const onEditClick = () => { 
    if (props.selectionModeActive) return;
    // 🟢 Block editing of phantom operations and operations user can't edit
    if (!canInteract.value) return;
    if (props.operation) emit('edit-operation', props.operation); 
};

const onDragStart = (event) => {
  // 🟢 Block dragging if user can't interact with operation
  if (!canInteract.value) {
      event.preventDefault();
      return;
  }
  if (!props.operation) return;
  const normalizedSelectedIds = props.selectedOperationIds.map((item) => String(item));
  const draggedOperationIds = isSelected.value && normalizedSelectedIds.length > 1
    ? normalizedSelectedIds
    : [String(props.operation._id)];
  const payload = {
    operation: props.operation,
    anchorOperationId: props.operation._id,
    selectedOperationIds: draggedOperationIds
  };
  cleanupDragArtifacts();
  if (draggedOperationIds.length > 1) {
    markDraggedGroupMembers(draggedOperationIds);
  }
  event.dataTransfer.setData('application/json', JSON.stringify(payload));
  chatTransfer.operation(event, props.operation);
  event.dataTransfer.effectAllowed = 'copyMove';
  const dragPreviewEl = buildGroupDragPreview(draggedOperationIds);
  if (dragPreviewEl) {
    event.dataTransfer.setDragImage(dragPreviewEl, 36, 18);
  }
  event.currentTarget.style.opacity = '0.5';
};
const onDragEnd = (event) => {
  event.currentTarget.style.opacity = '1';
  cleanupDragArtifacts();
};
const onDragOver = (event) => { event.preventDefault(); isDragOver.value = true; event.dataTransfer.dropEffect = 'move'; };
const onDragLeave = () => { isDragOver.value = false; };
const onDrop = (event) => {
  event.preventDefault(); isDragOver.value = false;
  const raw = event.dataTransfer.getData('application/json'); if (!raw) return;
  let payload = null; try { payload = JSON.parse(raw); } catch { return; }
  const operationData = payload?.operation?._id ? payload.operation : payload;
  if (!operationData || !operationData._id) return;
  emit('drop-operation', {
    operation: operationData,
    anchorOperationId: payload?.anchorOperationId || operationData._id,
    selectedOperationIds: Array.isArray(payload?.selectedOperationIds) ? payload.selectedOperationIds : [String(operationData._id)],
    toCellIndex: props.cellIndex
  });
};

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["hour-cell", { 'drag-over': isDragOver.value, 'compact-column': isCompactChipMode.value }]),
    "data-date-key": props.dateKey,
    "data-cell-index": props.cellIndex,
    onDragover: onDragOver,
    onDragleave: onDragLeave,
    onDrop: onDrop
  }, [
    (isPhantom.value)
      ? (_openBlock(), _createElementBlock("div", {
          key: 0,
          class: "operation-chip phantom",
          draggable: "false",
          onMouseenter: onPhantomMouseEnter,
          onMouseleave: onPhantomMouseLeave
        }, [
          _cache[1] || (_cache[1] = _createElementVNode("span", { class: "op-amount" }, "👁️‍🗨️ Занято", -1 /* CACHED */)),
          _createElementVNode("span", _hoisted_2, _toDisplayString(phantomChipTitle.value), 1 /* TEXT */)
        ], 32 /* NEED_HYDRATION */))
      : (__props.operation && isOpVisible.value)
        ? (_openBlock(), _createElementBlock("div", {
            key: 1,
            class: _normalizeClass(["operation-chip", { 
           transfer: isTransferOp.value, 
           income: __props.operation.type==='income' && !isWithdrawalOp.value && !isCreditIncomeOp.value, 
           expense: __props.operation.type==='expense' && !isWithdrawalOp.value && !isTechnicalOp.value && !isTransferOp.value,

           withdrawal: isWithdrawalOp.value,
            'work-act': isWorkActOp.value,
            technical: isTechnicalOp.value, 
            'credit-income': isCreditIncomeOp.value,
            'no-permission': !canInteract.value,
            compact: isCompactChipMode.value,
            selected: isSelected.value
        }]),
            "data-operation-id": __props.operation._id,
            title: `${_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))} ₸ · ${isTransferOp.value ? transferRoute.value : chipLabel.value}`,
            draggable: canInteract.value,
            onMouseenter: onOperationMouseEnter,
            onMouseleave: onOperationMouseLeave,
            onDragstart: onDragStart,
            onDragend: onDragEnd,
            onClick: _withModifiers(onEditClick, ["stop"])
          }, [
            (showManagerMarker.value)
              ? (_openBlock(), _createElementBlock("span", {
                  key: 0,
                  class: "operation-chip-marker",
                  title: __props.operation.updatedByRole === 'manager' ? 'Операция изменена менеджером' : 'Операция создана менеджером',
                  "aria-hidden": "true"
                }, null, 8 /* PROPS */, _hoisted_4))
              : (showOwnerEditedMarker.value)
                ? (_openBlock(), _createElementBlock("span", _hoisted_5))
                : _createCommentVNode("v-if", true),
            (isTransferOp.value)
              ? (_openBlock(), _createElementBlock(_Fragment, { key: 2 }, [
                  _createElementVNode("span", _hoisted_6, [
                    _createElementVNode("span", _hoisted_7, _toDisplayString(_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */),
                    _createElementVNode("span", _hoisted_8, _toDisplayString(_unref(formatShortNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */)
                  ]),
                  _createElementVNode("span", _hoisted_9, _toDisplayString(transferRoute.value), 1 /* TEXT */)
                ], 64 /* STABLE_FRAGMENT */))
              : (isWithdrawalOp.value)
                ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                    _createElementVNode("span", _hoisted_10, [
                      _cache[2] || (_cache[2] = _createTextVNode("- ", -1 /* CACHED */)),
                      _createElementVNode("span", _hoisted_11, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                      _createElementVNode("span", _hoisted_12, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                    ]),
                    _createElementVNode("span", _hoisted_13, _toDisplayString(__props.operation.destination || 'Вывод'), 1 /* TEXT */)
                  ], 64 /* STABLE_FRAGMENT */))
                : (isWorkActOp.value)
                  ? (_openBlock(), _createElementBlock(_Fragment, { key: 4 }, [
                      _createElementVNode("span", _hoisted_14, [
                        _cache[3] || (_cache[3] = _createTextVNode("✓ ", -1 /* CACHED */)),
                        _createElementVNode("span", _hoisted_15, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                        _createElementVNode("span", _hoisted_16, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                      ]),
                      _createElementVNode("span", _hoisted_17, _toDisplayString(chipLabel.value), 1 /* TEXT */)
                    ], 64 /* STABLE_FRAGMENT */))
                  : (isTechnicalOp.value)
                    ? (_openBlock(), _createElementBlock(_Fragment, { key: 5 }, [
                        _createElementVNode("span", _hoisted_18, [
                          _cache[4] || (_cache[4] = _createTextVNode("✓ ", -1 /* CACHED */)),
                          _createElementVNode("span", _hoisted_19, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                          _createElementVNode("span", _hoisted_20, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                        ]),
                        _createElementVNode("span", _hoisted_21, _toDisplayString(chipLabel.value), 1 /* TEXT */)
                      ], 64 /* STABLE_FRAGMENT */))
                    : (isCreditIncomeOp.value)
                      ? (_openBlock(), _createElementBlock(_Fragment, { key: 6 }, [
                          _createElementVNode("span", _hoisted_22, [
                            _cache[5] || (_cache[5] = _createTextVNode("+ ", -1 /* CACHED */)),
                            _createElementVNode("span", _hoisted_23, _toDisplayString(_unref(formatNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_24, _toDisplayString(_unref(formatShortNumber)(Math.abs(__props.operation.amount))), 1 /* TEXT */)
                          ]),
                          _cache[6] || (_cache[6] = _createElementVNode("span", { class: "op-meta" }, "Кредит", -1 /* CACHED */))
                        ], 64 /* STABLE_FRAGMENT */))
                      : (_openBlock(), _createElementBlock(_Fragment, { key: 7 }, [
                          _createCommentVNode(" ОБЫЧНЫЕ / ПРЕДОПЛАТА / ЗАКРЫТЫЕ "),
                          _createElementVNode("span", _hoisted_25, [
                            _createTextVNode(_toDisplayString(__props.operation.type === 'income' ? '+' : '-') + " ", 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_26, _toDisplayString(_unref(formatNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */),
                            _createElementVNode("span", _hoisted_27, _toDisplayString(_unref(formatShortNumber)(Math.abs(displayAmount.value ?? __props.operation.amount))), 1 /* TEXT */)
                          ]),
                          _createElementVNode("span", _hoisted_28, _toDisplayString(chipLabel.value), 1 /* TEXT */)
                        ], 64 /* STABLE_FRAGMENT */))
          ], 42 /* CLASS, PROPS, NEED_HYDRATION */, _hoisted_3))
        : (_openBlock(), _createElementBlock("div", {
            key: 2,
            class: "cell-empty-space",
            onClick: _cache[0] || (_cache[0] = $event => (onAddClick($event)))
          }, " ")),
    (isPhantom.value && phantomTooltipText.value && isPhantomHovered.value)
      ? (_openBlock(), _createElementBlock("div", _hoisted_29, [
          _createElementVNode("div", _hoisted_30, [
            _createElementVNode("span", _hoisted_31, _toDisplayString(phantomTooltipText.value), 1 /* TEXT */)
          ])
        ]))
      : _createCommentVNode("v-if", true),
    (__props.operation && isOpVisible.value && hasOperationTooltip.value && isOperationHovered.value)
      ? (_openBlock(), _createElementBlock("div", _hoisted_32, [
          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(operationTooltipRows.value, (row) => {
            return (_openBlock(), _createElementBlock("div", {
              key: row.label,
              class: "op-tooltip-row"
            }, [
              _createElementVNode("span", _hoisted_33, _toDisplayString(row.label) + ":", 1 /* TEXT */),
              _createElementVNode("span", {
                class: _normalizeClass(["op-tooltip-value", getTooltipValueClass(row.label)])
              }, _toDisplayString(row.value), 3 /* TEXT, CLASS */)
            ]))
          }), 128 /* KEYED_FRAGMENT */))
        ]))
      : _createCommentVNode("v-if", true)
  ], 42 /* CLASS, PROPS, NEED_HYDRATION */, _hoisted_1))
}
}

}
component.__scopeId="data-v-ixhourcell";export default component;
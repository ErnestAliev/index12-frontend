<script setup>
import { isSystemWithdrawal } from '@/utils/transferLabels.js';
import { onMounted, onBeforeUnmount, ref, computed, nextTick, watch } from 'vue';
import axios from 'axios';
import html2canvas from 'html2canvas';
import { useMainStore } from '@/stores/mainStore';
import { useProjectionStore } from '@/stores/projectionStore';
import { formatNumber } from '@/utils/formatters.js';
import { getHeaderWidgetColumns } from '@/utils/homeLayout.js';
import { getWorkspaceWindow } from '@/utils/workspaceScroll.js';
import { createGraphGestureGuard } from '@/utils/graphGestureGuard.js';
import { bindGraphGestureGuard } from '@/utils/graphGestureListeners.js';

import { usePermissions } from '@/composables/usePermissions';

// Компоненты
import IncomePopup from '@/components/IncomePopup.vue'; 
import ExpensePopup from '@/components/ExpensePopup.vue'; 
import TransferPopup from '@/components/TransferPopup.vue';

import TheHeader from '@/components/TheHeader.vue';
import CellContextMenu from '@/components/CellContextMenu.vue';
import DayColumn from '@/components/DayColumn.vue';
import TimelineSwitcher from '@/components/TimelineSwitcher.vue';
import GraphRenderer from '@/components/GraphRenderer.vue';
import YAxisPanel from '@/components/YAxisPanel.vue';
import ImportExportModal from '@/components/ImportExportModal.vue';
import GraphModal from '@/components/GraphModal.vue';
import AboutModal from '@/components/AboutModal.vue';

import RetailClosurePopup from '@/components/RetailClosurePopup.vue'; 
import RefundPopup from '@/components/RefundPopup.vue'; 

// 🟢 2. Импорт модала приглашения сотрудников
import InviteEmployeeModal from '@/components/InviteEmployeeModal.vue';
import WorkspaceDashboardModal from '@/components/WorkspaceDashboardModal.vue';
import PaymentReceiptModal from '@/components/PaymentReceiptModal.vue';
import {useTeamChatStore} from '@/stores/teamChatStore';
import UiIcon from '@/components/UiIcon.vue';
import CodexChatWindow from '@/components/CodexChatWindow.vue';
import CodexIcon from '@/components/CodexIcon.vue';
import EditorModal from '@/components/EditorModal.vue';
import ContractorEditorModal from '@/components/ContractorEditorModal.vue';
import {useWindowPreferences} from '@/composables/useWindowPreferences.js';
import ChangeHistoryPanel from '@/components/ChangeHistoryPanel.vue';
import ThemeSettingsPanel from '@/components/ThemeSettingsPanel.vue';
import BusinessCalendar from '@/components/BusinessCalendar.vue';
import { useBusinessMonitor } from '@/composables/useBusinessMonitor';
import { useAppearanceStore } from '@/stores/appearanceStore';
import { teamAuthUrl } from '@/utils/teamDestination';
import { useRoute } from 'vue-router';

('--- HomeView.vue v52.1 (Delete Fix) Loaded ---'); 

const mainStore = useMainStore();
const projectionStore = useProjectionStore();
const permissions = usePermissions();
const appearance = useAppearanceStore();
const showThemeSettings = ref(false);
const showChangeHistory=ref(false);
const showBusinessCalendar = ref(false);
useBusinessMonitor(() => { showBusinessCalendar.value = false; }, () => { showBusinessCalendar.value = true; });
const toggleThemeSettings = () => { showThemeSettings.value = !showThemeSettings.value; if (showThemeSettings.value) showCodex.value = false; };

// --- CONSTANTS ---
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// ВАЖНО: в проде не должно падать на localhost.
// Если VITE_API_BASE_URL не задан — идем на тот же домен: https://<site>/api
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  || (isLocalhost ? 'http://localhost:3000/api' : `${window.location.origin}/api`);

const baseUrlCalculated = API_BASE_URL.replace(/\/api$/, '');
const teamRoute = useRoute();
const googleAuthUrl = computed(() => teamAuthUrl(`${baseUrlCalculated}/auth/google`, teamRoute.fullPath));
const devAuthUrl = `${baseUrlCalculated}/auth/dev-login`;

// Состояния модальных окон
const showImportModal = ref(false); 
const showGraphModal = ref(false);
const showAboutModal = ref(false);

const showWorkspaceModal = ref(false); // 🟢 NEW: Unified workspace/project modal
const showCodex = ref(false);
const teamChat=useTeamChatStore();
const showReceiptModal = ref(false);   // 🟢 NEW: Payment receipt generator
const showEditorModal = ref(false);    // Editor modal opens from header button
const showContractorEditorModal = ref(false);

// Период управляется через перелистывание месяцев, без отдельного окна выбора
const selectedMonthStart = ref(null);

const monthTransitioning = ref(false);
const triggerMonthAnimation = () => {
  monthTransitioning.value = true;
  setTimeout(() => { monthTransitioning.value = false; }, 350);
};

const setMonthRange = async (baseDate) => {
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const end = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  selectedMonthStart.value = start;
  const monthDayCount = end.getDate();
  
  // Set periodFilter for widgets - full month
  mainStore.setPeriodFilter({
    mode: 'custom',
    customStart: start.toISOString(),
    customEnd: end.toISOString()
  });
  
  // 🔥 SMART BUFFER: Calculate buffer based on today's position in month
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isCurrentMonth = today.getFullYear() === start.getFullYear() && today.getMonth() === start.getMonth();
  
  let projectionStart = new Date(start);
  let projectionEnd = new Date(end);

  if (isFullMonthColumnMode.value) {
    // Full-month width mode: no buffer, timeline shows one month without horizontal scroll.
    projectionStart = new Date(start);
    projectionEnd = new Date(end);
  } else if (isCurrentMonth) {
    // Calculate how many days needed for centering (half of visible columns)
    const halfCols = Math.floor(VISIBLE_COLS.value / 2);
    
    // Days before today in current month
    const dayOfMonth = today.getDate();
    const daysBeforeInMonth = dayOfMonth - 1; // 01.02 = 0 days before
    
    // Days after today in current month
    const lastDayOfMonth = end.getDate();
    const daysAfterInMonth = lastDayOfMonth - dayOfMonth; // 01.02 in 28-day month = 27 days after
    
    // Calculate how much buffer we need
    const needBefore = Math.max(0, halfCols - daysBeforeInMonth); // If today=01.02, need 5 days from Jan
    const needAfter = Math.max(0, halfCols - daysAfterInMonth); // If today=28.02, need 5 days from Mar
    
    if (needBefore > 0) {
      // Extend backward into previous month
      projectionStart = new Date(start);
      projectionStart.setDate(start.getDate() - needBefore);
    }
    
    if (needAfter > 0) {
      // Extend forward into next month
      projectionEnd = new Date(end);
      projectionEnd.setDate(end.getDate() + needAfter);
    }
  } else {
    // Not current month - just add small buffer forward for scrolling
    projectionEnd = new Date(end);
    projectionEnd.setDate(end.getDate() + 6);
  }
  
  mainStore.setProjectionRange(projectionStart, projectionEnd);
  await mainStore.fetchOperationsRange(projectionStart, projectionEnd);
  if (isFullMonthColumnMode.value) {
    setColumnCount(monthDayCount, { fullMonth: true, alignToMonthStart: true });
  } else {
    scrollToMonthCenter(baseDate);
  }
  triggerMonthAnimation();
};

const goPrevMonth = async () => {
  const base = selectedMonthStart.value || new Date();
  const prev = new Date(base.getFullYear(), base.getMonth() - 1, 1);
  await setMonthRange(prev);
};

const goNextMonth = async () => {
  const base = selectedMonthStart.value || new Date();
  const next = new Date(base.getFullYear(), base.getMonth() + 1, 1);
  await setMonthRange(next);
};

const prevMonthLabel = computed(() => {
  const base = selectedMonthStart.value || new Date();
  const prev = new Date(base.getFullYear(), base.getMonth() - 1, 1);
  return prev.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
});

const nextMonthLabel = computed(() => {
  const base = selectedMonthStart.value || new Date();
  const next = new Date(base.getFullYear(), base.getMonth() + 1, 1);
  return next.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
});

// 🟢 Loading state for timeline and graphs
const isWorkspaceInitializing = ref(true);
const isDataLoading = computed(() => {
  return mainStore.isAuthLoading || isWorkspaceInitializing.value ||
    !workspaceWidth.value || !workspaceDays.value.length;
});
const currentTheme = computed(() => appearance.mode);

const toggleTheme = () => {
  appearance.setMode(currentTheme.value === 'dark' ? 'light' : 'dark');
};

const theHeaderRef = ref(null);

const _isPersonalTransferWithdrawal = (op) => isSystemWithdrawal(op);

// Состояние для Prepayment Modal (Сценарий 1)
const isPrepaymentModalVisible = ref(false);
const prepaymentData = ref({});
const prepaymentDateKey = ref('');

// Состояния основных попапов
const isIncomePopupVisible = ref(false);
const isExpensePopupVisible = ref(false);
const isTransferPopupVisible = ref(false);
const isWithdrawalPopupVisible = ref(false);
const isRetailPopupVisible = ref(false);
const isRefundPopupVisible = ref(false);
// 🟢 2. Состояние для попапа деталей налога

// --- Меню пользователя ---
const showUserMenu = ref(false);
const userButtonRef = ref(null);
const userMenuPosition = ref({ top: '0px', left: '0px' });

const handleLogout = () => {
  showUserMenu.value = false;
  mainStore.logout();
};

const toggleUserMenu = (event) => {
  event.stopPropagation();
  if (!userButtonRef.value) return;
  const menuWidth = 180;
  const menuMargin = 8;
  const menuHeight = 82; 
  const rect = userButtonRef.value.getBoundingClientRect();
  const left = rect.left - menuWidth - menuMargin;
  const top = rect.bottom - menuHeight;
  userMenuPosition.value = { top: `${top}px`, left: `${left}px` };
  showUserMenu.value = !showUserMenu.value;
};

const closeAllMenus = () => {
  if (isContextMenuVisible.value) isContextMenuVisible.value = false;
  if (showUserMenu.value) showUserMenu.value = false;
};

async function handleImportComplete() {
  showImportModal.value = false;
  try {
    await mainStore.forceRefreshAll();
    rebuildVisibleDays(); 
  } catch (error) {
    console.error(error);
  }
}

const debounce = (func, delay) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
};

// --- HANDLERS ---

// 1. ОБРАБОТЧИК: Переключение на окно предоплаты
const handleSwitchToPrepayment = (data) => {
    const rawDate = data.date || new Date();
    const d = new Date(rawDate);
    prepaymentDateKey.value = mainStore._getDateKey(d);
    
    prepaymentData.value = { 
      ...data,
      amount: Math.abs(data.amount || 0),
      contractorId: data.contractorId,
      counterpartyIndividualId: data.counterpartyIndividualId,
      operationToEdit: null 
    };
    
    isIncomePopupVisible.value = false;
    isPrepaymentModalVisible.value = true;
};

// 2. ОБРАБОТЧИК: Сохранение предоплаты
const handlePrepaymentSave = async (finalData) => {
    isPrepaymentModalVisible.value = false;
    try {
        if (!finalData.cellIndex && finalData.cellIndex !== 0) {
            finalData.cellIndex = await mainStore.getFirstFreeCellIndex(finalData.dateKey);
        }

        const prepayIds = mainStore.getPrepaymentCategoryIds;
        if (prepayIds.length > 0 && !finalData.prepaymentId) {
            finalData.prepaymentId = prepayIds[0];
        }

        finalData.description = `Предоплата`;

        await mainStore.createEvent(finalData);
        // 🟢 FIX: Убраны fetchAllEntities и loadCalculationData
    } catch (e) {
        console.error('Prepayment Save Error:', e);
        alert('Не удалось сохранить предоплату: ' + e.message);
    }
};

const handleOperationSave = async ({ mode, id, data, originalOperation, counterpartyDefaults = null }) => {
    if (data.type === 'income') isIncomePopupVisible.value = false;
    else isExpensePopupVisible.value = false;
    
    operationToEdit.value = null;

    try {
        if (mode === 'create') {
             if (data.cellIndex === undefined) {
                 const dateKey = data.dateKey || mainStore._getDateKey(new Date(data.date));
                 data.cellIndex = await mainStore.getFirstFreeCellIndex(dateKey);
             }
             await mainStore.createEvent(data);
        } else if (mode === 'edit') {
            await mainStore.updateOperation(id, data);
        }
        if (counterpartyDefaults) {
            await mainStore.batchUpdateEntities(counterpartyDefaults.entityPath, [counterpartyDefaults.updateData]);
        }
        // 🟢 FIX: Убрана loadCalculationData, store сам обновляет проекцию
    } catch (error) {
        console.error('Save Error (Operation):', error);
        alert('Ошибка сохранения операции.');
    }
};

const initializeToday = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; }
const today = ref(initializeToday());
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const getDayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date - start) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};
const _getDateKey = (date) => `${date.getFullYear()}-${getDayOfYear(date)}`;
const _parseDateKey = (dateKey) => {
    if (typeof dateKey !== 'string' || !dateKey.includes('-')) return new Date(); 
    const [year, doy] = dateKey.split('-').map(Number);
    if (isNaN(year) || isNaN(doy)) return new Date();
    const date = new Date(year, 0, 1); date.setDate(doy); return date;
};

const VISIBLE_COLS = ref(11); // Default: 11 columns - today centered at position 5
const CENTER_INDEX = computed(() => Math.floor((VISIBLE_COLS.value - 1) / 2));
const viewMode = ref('3m'); // 🔴 VISUALIZATION ONLY - does NOT affect calculations
const isFullMonthColumnMode = ref(false);
const getDaysInMonth = (baseDate) => new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0).getDate();
const fullMonthDays = computed(() => {
  const base = selectedMonthStart.value ? new Date(selectedMonthStart.value) : new Date(today.value);
  return getDaysInMonth(base);
});
const fullMonthButtonLabel = computed(() => `${fullMonthDays.value}д`);
const isFullMonthButtonActive = computed(() => isFullMonthColumnMode.value && VISIBLE_COLS.value === fullMonthDays.value);
const timelineGridTemplateColumns = computed(() => {
  const count = Math.max(1, renderedColumnCount.value);
  return `repeat(${count}, minmax(0, 1fr))`;
});
const isScrollActive = computed(() => !isFullMonthColumnMode.value);
// 🔥 UNIFIED: totalDays comes from projection, NOT from viewMode
const totalDays = computed(() => mainStore.projection?.totalDays || 30);
watch(totalDays, async () => { await nextTick(); updateScrollbarMetrics(); });

// 🔥 SYNCHRONIZED WITH PROJECTION: globalTodayIndex is days from projection.rangeStartDate to today
const globalTodayIndex = computed(() => {
  const startDate = mainStore.projection?.rangeStartDate;
  if (!startDate) return 0;
  
  const start = new Date(startDate); // Convert string to Date
  start.setHours(0, 0, 0, 0);
  const tod = new Date(today.value);
  tod.setHours(0, 0, 0, 0);
  
  // Days from projection start to today
  const diffTime = tod.getTime() - start.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, Math.min(diffDays, totalDays.value - 1));
});

const virtualStartIndex = ref(0);
const globalIndexFromLocal = (localIndex) => virtualStartIndex.value + localIndex;

// 🔥 SYNCHRONIZED WITH PROJECTION: build dates from projection.rangeStartDate
const dateFromGlobalIndex = (globalIndex) => {
  const startDate = mainStore.projection?.rangeStartDate;
  if (!startDate) {
    // Fallback if projection not loaded
    return new Date(today.value);
  }
  
  const d = new Date(startDate); // Convert string to Date
  d.setDate(d.getDate() + globalIndex);
  return d;
};

const visibleDays = ref([]);
const isContextMenuVisible = ref(false);
const contextMenuPosition = ref({ top: '0px', left: '0px' });
const selectedDay = ref(null);
const selectedCellIndex = ref(0);
const operationToEdit = ref(null);
const selectedOperationIds = ref([]);
const isShiftPressed = ref(false);
const isTimelineSelecting = ref(false);
const timelineSelectionBox = ref(null);
const suppressContextMenuUntil = ref(0);

const TIMELINE_SELECTION_THRESHOLD = 4;
const CONTEXT_MENU_SUPPRESS_MS = 180;
const selectionGesture = {
  startClientX: 0,
  startClientY: 0,
  hasMoved: false
};

const minDateFromProjection = computed(() => mainStore.projection.rangeStartDate ? new Date(mainStore.projection.rangeStartDate) : null);
const maxDateFromProjection = computed(() => mainStore.projection.rangeEndDate ? new Date(mainStore.projection.rangeEndDate) : null);

const mainContentRef = ref(null);
const workspaceScrollRef = ref(null);
const workspaceWidth = ref(0);
const workspaceScrollLeft = ref(0);
let resizeObserver = null;
let workspaceResizeFrame = null;
const workspaceWindow = computed(() => getWorkspaceWindow({
  viewportWidth: workspaceWidth.value,
  visibleColumns: VISIBLE_COLS.value,
  totalDays: totalDays.value,
  scrollLeft: workspaceScrollLeft.value,
  enabled: isScrollActive.value,
  lockedStartIndex: virtualStartIndex.value,
}));
// Stable scalar dependencies keep the canvas and cells unchanged on pixel
// scroll events. Only crossing a buffered page replaces their shared dates.
const renderedStartIndex = computed(() => workspaceWindow.value.startIndex);
const renderedColumnCount = computed(() => workspaceWindow.value.count);
const workspaceDays = computed(() => {
  // Until projection dates arrive there is no stable date key to render.
  // Reusing today's key for every placeholder breaks keyed column identity.
  if (!mainStore.projection?.rangeStartDate) return [];
  const tomorrow = new Date(today.value);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return Array.from({ length: renderedColumnCount.value }, (_, i) => {
    const index = renderedStartIndex.value + i;
    const date = dateFromGlobalIndex(index);
    return { id: _getDateKey(date), date, dateKey: _getDateKey(date),
      isToday: sameDay(date, today.value), isTomorrow: sameDay(date, tomorrow), dayOfYear: getDayOfYear(date) };
  });
});
const workspaceColumnWidth = computed(() => workspaceWidth.value / Math.max(1, VISIBLE_COLS.value));
const compactAmounts = true;
const workspacePaneStyle = computed(() => ({
  width: `${renderedColumnCount.value * workspaceColumnWidth.value}px`,
  marginLeft: `${isScrollActive.value ? renderedStartIndex.value * workspaceColumnWidth.value : 0}px`,
}));
const workspaceContentStyle = computed(() => ({ width: `${workspaceWindow.value.totalWidth}px` }));
const workspaceLoadingStyle = computed(() => ({
  width: workspaceWidth.value ? `${workspaceWidth.value}px` : '100%',
  left: `${workspaceScrollLeft.value}px`,
}));
const timelineGridRef = ref(null);
const timelineGridContentRef = ref(null);
const yAxisLabels = ref([]); 
const resizerRef = ref(null);
const dividerWrapperRef = ref(null);
const yAxisPanelRef = ref(null);
const customScrollbarTrackRef = ref(null);
const scrollbarThumbWidth = ref(0);
const scrollbarThumbX = ref(0);
const scrollbarVisible = ref(false); // 🔴 NEW: автоскрытие скролла
let scrollbarHideTimeout = null;
const graphAreaRef = ref(null);
const homeHeaderRef = ref(null);
const headerResizerRef = ref(null);

const TIMELINE_MIN = 100;
const GRAPH_MIN    = 115;
const DIVIDER_H    = 28;
const HEADER_MIN_H = 132; 
const HEADER_MAX_H_RATIO = 0.8; 
const homeWindow=useWindowPreferences('homeWindow',{headerHeight:HEADER_MIN_H,timelineHeight:318,chartsExpanded:true});
const headerHeightPx = computed({get:()=>homeWindow.value.headerHeight,set:v=>homeWindow.value.headerHeight=v});
const timelineHeightPx = computed({get:()=>homeWindow.value.timelineHeight,set:v=>homeWindow.value.timelineHeight=v});

const clearTimelineSelection = () => {
  selectedOperationIds.value = [];
};

const markContextMenuSuppressed = (durationMs = CONTEXT_MENU_SUPPRESS_MS) => {
  suppressContextMenuUntil.value = Date.now() + durationMs;
};

const shouldSuppressContextMenu = () => {
  return isTimelineSelecting.value || Date.now() < suppressContextMenuUntil.value;
};

const getTimelineBounds = () => {
  const rect = timelineGridRef.value?.getBoundingClientRect();
  const viewport = workspaceScrollRef.value?.getBoundingClientRect();
  if (!rect || !viewport) return rect || null;
  return { left: Math.max(rect.left, viewport.left), right: Math.min(rect.right, viewport.right),
    top: rect.top, bottom: rect.bottom };
};

const clampPointToTimeline = (clientX, clientY) => {
  const rect = getTimelineBounds();
  if (!rect) return null;

  return {
    x: Math.max(rect.left, Math.min(clientX, rect.right)),
    y: Math.max(rect.top, Math.min(clientY, rect.bottom))
  };
};

const rectsIntersect = (a, b) => {
  if (!a || !b) return false;
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
};

const updateTimelineSelection = (clientX, clientY) => {
  const rect = getTimelineBounds();
  const clamped = clampPointToTimeline(clientX, clientY);
  const container = timelineGridRef.value;
  if (!rect || !clamped || !container) return;

  const left = Math.min(selectionGesture.startClientX, clamped.x);
  const right = Math.max(selectionGesture.startClientX, clamped.x);
  const top = Math.min(selectionGesture.startClientY, clamped.y);
  const bottom = Math.max(selectionGesture.startClientY, clamped.y);
  const width = right - left;
  const height = bottom - top;

  timelineSelectionBox.value = {
    left: left - container.getBoundingClientRect().left + container.scrollLeft,
    top: top - rect.top + container.scrollTop,
    width,
    height
  };

  if (width < TIMELINE_SELECTION_THRESHOLD && height < TIMELINE_SELECTION_THRESHOLD) {
    return;
  }

  selectionGesture.hasMoved = true;

  const selectionRect = { left, right, top, bottom };
  const chipNodes = Array.from(container.querySelectorAll('.operation-chip[data-operation-id]'));
  const nextSelectedIds = chipNodes
    .filter((node) => rectsIntersect(selectionRect, node.getBoundingClientRect()))
    .map((node) => String(node.dataset.operationId))
    .filter(Boolean);

  selectedOperationIds.value = Array.from(new Set(nextSelectedIds));
};

const detachTimelineSelectionListeners = () => {
  window.removeEventListener('mousemove', handleTimelineSelectionMouseMove);
  window.removeEventListener('mouseup', handleTimelineSelectionMouseUp);
  document.body.style.userSelect = '';
  document.body.style.cursor = '';
};

function handleTimelineSelectionMouseMove(event) {
  if (!isTimelineSelecting.value) return;
  updateTimelineSelection(event.clientX, event.clientY);
}

function handleTimelineSelectionMouseUp(event) {
  if (!isTimelineSelecting.value) return;
  updateTimelineSelection(event.clientX, event.clientY);
  detachTimelineSelectionListeners();
  isTimelineSelecting.value = false;
  timelineSelectionBox.value = null;
  markContextMenuSuppressed();
}

const handleTimelineMouseDownCapture = (event) => {
  if (event.button !== 0) return;

  const targetChip = event.target.closest('.operation-chip[data-operation-id]');
  const targetChipId = targetChip?.dataset?.operationId ? String(targetChip.dataset.operationId) : null;

  if (!event.shiftKey) {
    if (selectedOperationIds.value.length && (!targetChipId || !selectedOperationIds.value.includes(targetChipId))) {
      clearTimelineSelection();
    }
    return;
  }

  if (!timelineGridRef.value || mainStore.workspaceRole === 'analyst') return;

  const clamped = clampPointToTimeline(event.clientX, event.clientY);
  if (!clamped) return;

  isContextMenuVisible.value = false;
  isTimelineSelecting.value = true;
  selectionGesture.startClientX = clamped.x;
  selectionGesture.startClientY = clamped.y;
  selectionGesture.hasMoved = false;
  selectedOperationIds.value = [];
  timelineSelectionBox.value = { left: 0, top: 0, width: 0, height: 0 };

  window.addEventListener('mousemove', handleTimelineSelectionMouseMove);
  window.addEventListener('mouseup', handleTimelineSelectionMouseUp);
  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'crosshair';

  event.preventDefault();
  event.stopPropagation();
};

// Charts expansion state
const isChartsExpanded = computed({get:()=>homeWindow.value.chartsExpanded,set:v=>homeWindow.value.chartsExpanded=v});

watch(() => mainStore.isHeaderExpanded, (isExpanded) => {
    if (isExpanded) {
        // Calculate rows needed: dashboardLayout + 2 fixed widgets (currentTotal, futureTotal)
        const totalWidgets = mainStore.dashboardLayout.length + 2;
        const rowSize = getHeaderWidgetColumns({ width: window.innerWidth, height: window.innerHeight });
        const rows = Math.min(3, Math.ceil(totalWidgets / rowSize));
        // Each row: 130px + padding between rows
        headerHeightPx.value = rows * 130 + 20; 
    } else {
        headerHeightPx.value = 132;
    }
    applyHeaderHeight(headerHeightPx.value);
    nextTick(() => { onWindowResize(); });
});

const openContextMenu = (day, event, cellIndex) => {
  event.stopPropagation();
  if (event.shiftKey || shouldSuppressContextMenu()) return;
  // 🟢 PERMISSION CHECK
  if (!mainStore.canEdit) return;
  
  // 🟢 ZONE CHECK: Only allow context menu in timeline area
  const clickTarget = event.target;
  const timelineGrid = timelineGridRef.value;
  if (!timelineGrid || !timelineGrid.contains(clickTarget)) {
    return; // Click is outside timeline area, don't show menu
  }

  selectedDay.value = day; 
  selectedCellIndex.value = cellIndex;
  
  const menuWidth = 260;
  const menuHeight = 150;
  const padding = 10;
  
  // Get the clicked cell's bounding rectangle
  const cellElement = clickTarget.closest('.hour-cell');
  let centerX, centerY;
  
  if (cellElement) {
    const cellRect = cellElement.getBoundingClientRect();
    centerX = cellRect.left + (cellRect.width / 2);
    centerY = cellRect.top + (cellRect.height / 2);
  } else {
    // Fallback to cursor position if cell not found
    centerX = event.clientX;
    centerY = event.clientY;
  }
  
  const windowWidth = window.innerWidth;
  const windowHeight = window.innerHeight;
  
  // Calculate menu edges from center position
  let finalX = centerX;
  let finalY = centerY;
  
  // Check horizontal boundaries (menu will be centered, so check half-width on each side)
  const leftEdge = finalX - (menuWidth / 2);
  const rightEdge = finalX + (menuWidth / 2);
  
  if (rightEdge > windowWidth - padding) {
    // Too close to right edge, shift left
    finalX = windowWidth - (menuWidth / 2) - padding;
  } else if (leftEdge < padding) {
    // Too close to left edge, shift right
    finalX = (menuWidth / 2) + padding;
  }
  
  // Check vertical boundaries (menu will be centered, so check half-height on each side)
  const topEdge = finalY - (menuHeight / 2);
  const bottomEdge = finalY + (menuHeight / 2);
  
  if (bottomEdge > windowHeight - padding) {
    // Too close to bottom edge, shift up
    finalY = windowHeight - (menuHeight / 2) - padding;
  } else if (topEdge < padding) {
    // Too close to top edge, shift down
    finalY = (menuHeight / 2) + padding;
  }
  
  const newPos = { 
    top: `${finalY}px`, 
    left: `${finalX}px`,
    transform: 'translate(-50%, -50%)',
    right: 'auto' 
  };
  
  contextMenuPosition.value = newPos;
  isContextMenuVisible.value = true;
};

const handleContextMenuSelect = (type) => {
  isContextMenuVisible.value = false;
  if (!selectedDay.value) return;
  operationToEdit.value = null;

  if (type === 'transfer') { 
      isTransferPopupVisible.value = true; 
  } else { 
      openPopup(type); 
  }
};

const openPopup = (type) => {
    if (type === 'income') {
        isIncomePopupVisible.value = true;
    } else if (type === 'expense') {
        isExpensePopupVisible.value = true;
    }
};

const handleEditOperation = (operation) => {
  operationToEdit.value = operation;
  const opDate = _parseDateKey(operation.dateKey); 
  selectedDay.value = { date: opDate, dayOfYear: operation.dayOfYear, dateKey: operation.dateKey };
  selectedCellIndex.value = operation.cellIndex;

  if (mainStore._isRetailWriteOff(operation)) {
      isRetailPopupVisible.value = true;
      return;
  }
  const catId = operation.categoryId?._id || operation.categoryId;
  if (mainStore.refundCategoryId && catId === mainStore.refundCategoryId) {
      isRefundPopupVisible.value = true;
      return;
  }
  if (operation.type === 'transfer' || operation.isTransfer || _isPersonalTransferWithdrawal(operation)) {
    isTransferPopupVisible.value = true;
    return;
  } 
  if (operation.isWithdrawal) {
    isWithdrawalPopupVisible.value = true;
    return;
  }
  if (operation.type === 'income') {
    isIncomePopupVisible.value = true;
    return;
  }
  isExpensePopupVisible.value = true; 
};

const handleClosePopup = () => { 
    isIncomePopupVisible.value = false; 
    isExpensePopupVisible.value = false;
    operationToEdit.value = null; 
};
const handleCloseTransferPopup = () => { isTransferPopupVisible.value = false; operationToEdit.value = null; };
const handleCloseWithdrawalPopup = () => { isWithdrawalPopupVisible.value = false; operationToEdit.value = null; };

const debouncedFetchVisibleDays = debounce(() => { visibleDays.value.forEach(day => mainStore.fetchOperations(day.dateKey)); }, 300); 
const recalcProjectionForCurrentView = async () => { await mainStore.loadCalculationData(viewMode.value, today.value); };
const handleOperationDelete = async (operation) => {
    if (!operation) return;
    handleClosePopup();
    handleCloseTransferPopup();
    handleCloseWithdrawalPopup();
    try {
        await mainStore.deleteOperation(operation);
    } catch (error) {
        alert('Ошибка удаления: ' + error.message);
    }
};

const scrollInterval = ref(null);
const isAutoScrolling = ref(false);
const stopAutoScroll = () => { if (scrollInterval.value) { clearInterval(scrollInterval.value); scrollInterval.value = null; } isAutoScrolling.value = false; };
const onContainerDragOver = (e) => {
  if (!isScrollActive.value) return;
  if (!timelineGridRef.value) return;
  const rect = getTimelineBounds();
  const mouseX = e.clientX;
  const threshold = 80;
  const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value);
  let direction = 0; 
  if (mouseX < rect.left + threshold) direction = -1; else if (mouseX > rect.right - threshold) direction = 1;
  if (direction !== 0) { if (!isAutoScrolling.value) { isAutoScrolling.value = true; scrollInterval.value = setInterval(() => { const nextVal = virtualStartIndex.value + direction; if (nextVal >= 0 && nextVal <= maxVirtual) { virtualStartIndex.value = nextVal; rebuildVisibleDays(); updateScrollbarMetrics(); } else { stopAutoScroll(); } }, 100); } } else { stopAutoScroll(); }
};
const onContainerDragLeave = (e) => { stopAutoScroll(); };
const handleOperationDrop = async (dropData) => {
  stopAutoScroll();

  const operation = dropData.operation;
  const oldDateKey = operation?.dateKey;
  const newDateKey = dropData.toDateKey;
  const newCellIndex = dropData.toCellIndex;
  const targetDate = dropData.targetDate || null;

  if (!operation?._id || !oldDateKey || !newDateKey) return;

  const selectedIds = Array.isArray(dropData.selectedOperationIds)
    ? Array.from(new Set(dropData.selectedOperationIds.map((item) => String(item))))
    : [String(operation._id)];

  const selectedOpsMap = new Map(
    (Array.isArray(mainStore.displayOperationsFlat) ? mainStore.displayOperationsFlat : [])
      .filter((item) => item?._id)
      .map((item) => [String(item._id), item])
  );

  const selectedOps = selectedIds
    .map((id) => selectedOpsMap.get(id))
    .filter((item) => item && permissions.canMoveOperation(item));

  const anchorOperation = selectedOps.find((item) => String(item._id) === String(dropData.anchorOperationId))
    || selectedOps.find((item) => String(item._id) === String(operation._id))
    || operation;

  try {
    if (selectedOps.length > 1) {
      await mainStore.moveOperationsBatch(selectedOps, anchorOperation, newDateKey, newCellIndex, targetDate);
      return;
    }
    if (oldDateKey === newDateKey && operation.cellIndex === newCellIndex) return;
    await mainStore.moveOperation(operation, oldDateKey, newDateKey, newCellIndex, targetDate);
  } catch (error) {
    alert('Ошибка перемещения: ' + error.message);
  }
};
const rebuildVisibleDays = ({ fromScroll = false } = {}) => {
  const tomorrow = new Date(today.value);
  tomorrow.setDate(tomorrow.getDate() + 1);
  visibleDays.value = Array.from({ length: VISIBLE_COLS.value }, (_, i) => {
    const date = dateFromGlobalIndex(globalIndexFromLocal(i));
    return { id: i, date, isToday: sameDay(date, today.value), isTomorrow: sameDay(date, tomorrow),
      dayOfYear: getDayOfYear(date), dateKey: _getDateKey(date) };
  });
  debouncedFetchVisibleDays();
  // Never write scrollLeft back during native scrolling: doing so cancels
  // Safari's momentum and snaps a fractional swipe to a whole day.
  if (!fromScroll) nextTick(syncWorkspaceScrollToIndex);
};

const alignTimelineToSelectedMonthStart = () => {
  const rangeStart = mainStore.projection?.rangeStartDate;
  if (!rangeStart) {
    clampVirtualStart(0);
    return;
  }

  const projectionStart = new Date(rangeStart);
  projectionStart.setHours(0, 0, 0, 0);

  const monthStart = selectedMonthStart.value ? new Date(selectedMonthStart.value) : new Date(today.value);
  monthStart.setHours(0, 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  const offsetDays = Math.round((monthStart.getTime() - projectionStart.getTime()) / msPerDay);
  const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value);
  virtualStartIndex.value = Math.max(0, Math.min(offsetDays, maxVirtual));
  rebuildVisibleDays();
  nextTick(() => updateScrollbarMetrics());
};

// Set column count and rebuild
const setColumnCount = (count, options = {}) => {
  const { fullMonth = false, alignToMonthStart = false } = options;
  const modeChanged = isFullMonthColumnMode.value !== fullMonth;
  if (count === VISIBLE_COLS.value && !modeChanged) {
    if (fullMonth && alignToMonthStart) alignTimelineToSelectedMonthStart();
    return;
  }
  isFullMonthColumnMode.value = fullMonth;
  VISIBLE_COLS.value = count;

  if (fullMonth && alignToMonthStart) {
    alignTimelineToSelectedMonthStart();
    return;
  }

  const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value);
  const targetIndex = Math.max(0, Math.min(globalTodayIndex.value - CENTER_INDEX.value, maxVirtual));
  virtualStartIndex.value = targetIndex;
  rebuildVisibleDays();
  nextTick(() => updateScrollbarMetrics());
};

const setFullMonthColumnCount = () => {
  const days = fullMonthDays.value;
  setColumnCount(days, { fullMonth: true, alignToMonthStart: true });
};

const clampVirtualStart = (targetDayIndex) => {
  const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value);
  const startIdx = Math.max(0, Math.min(targetDayIndex - CENTER_INDEX.value, maxVirtual));
  virtualStartIndex.value = startIdx;
  rebuildVisibleDays();
  nextTick(() => updateScrollbarMetrics());
};

const scrollToMonthCenter = (baseDate) => {
  const startDate = mainStore.projection?.rangeStartDate;
  const total = totalDays.value || 0;
  if (!startDate || !total) {
    clampVirtualStart(0);
    return;
  }

  const msPerDay = 1000 * 60 * 60 * 24;
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const todayDate = new Date(today.value);
  todayDate.setHours(0, 0, 0, 0);

  // Always center on today - timeline is independent of month boundaries
  const diff = Math.round((todayDate.getTime() - start.getTime()) / msPerDay);
  const targetDayIndex = Math.max(0, Math.min(diff, total - 1));

  clampVirtualStart(targetDayIndex);
};
const generateVisibleDays = () => { rebuildVisibleDays(); };
const clampHeaderHeight = (rawPx) => { const maxHeight = window.innerHeight * HEADER_MAX_H_RATIO; return Math.min(Math.max(rawPx, HEADER_MIN_H), maxHeight); };
const applyHeaderHeight = (newPx) => { headerHeightPx.value = Math.round(newPx); if (homeHeaderRef.value) { homeHeaderRef.value.style.height = `${headerHeightPx.value}px`; } };
const headerExpandedTarget = () => clampHeaderHeight(window.innerHeight * 0.5);
watch(headerHeightPx,value=>{if(homeHeaderRef.value)homeHeaderRef.value.style.height=`${value}px`;});
watch(timelineHeightPx,value=>{if(timelineGridRef.value)timelineGridRef.value.style.height=`${value}px`;});
const isHeaderTall = computed(() => headerHeightPx.value > HEADER_MIN_H + 10);
// Header resizer: track mouse/touch movement to distinguish click from drag
let headerResizeStartY = 0;
let headerResizeHasMoved = false;
const CLICK_THRESHOLD = 5; // pixels

const initHeaderResize = (e) => {
  e.preventDefault();
  headerResizeStartY = e.touches ? e.touches[0].clientY : e.clientY;
  headerResizeHasMoved = false;
  
  window.addEventListener('mousemove', doHeaderResize);
  window.addEventListener('touchmove', doHeaderResize, { passive: false });
  window.addEventListener('mouseup', stopHeaderResize);
  window.addEventListener('touchend', stopHeaderResize);
};

const doHeaderResize = (e) => {
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  const distance = Math.abs(y - headerResizeStartY);
  
  if (distance > CLICK_THRESHOLD) {
    headerResizeHasMoved = true;
    applyHeaderHeight(clampHeaderHeight(y));
  }
};

const stopHeaderResize = () => {
  window.removeEventListener('mousemove', doHeaderResize);
  window.removeEventListener('touchmove', doHeaderResize);
  window.removeEventListener('mouseup', stopHeaderResize);
  window.removeEventListener('touchend', stopHeaderResize);

  // Если это клик без драга — быстрый тоггл высоты (как у TimelineSwitcher)
  if (!headerResizeHasMoved) {
    const target = isHeaderTall.value ? HEADER_MIN_H : headerExpandedTarget();
    applyHeaderHeight(target);
  }
};
const clampTimelineHeight = (rawPx) => { const container = mainContentRef.value; if (!container) return timelineHeightPx.value; const headerTotalH = headerHeightPx.value + 15; const containerH = window.innerHeight - headerTotalH; const maxTop = Math.max(0, containerH - DIVIDER_H - GRAPH_MIN); const minTop = TIMELINE_MIN; return Math.min(Math.max(rawPx, minTop), maxTop); };
const applyHeights = (timelinePx) => {
  timelineHeightPx.value = Math.round(timelinePx);
  if (timelineGridRef.value) {
    timelineGridRef.value.style.height = `${timelineHeightPx.value}px`;
  }
};

// Vertical resizer: track movement to distinguish click from drag
let verticalResizeStartY = 0;
let verticalResizeHasMoved = false;
let isDraggingResizer = false; // Flag to prevent ResizeObserver interference

  const initResize = (e) => {
    e.preventDefault();
    
    // Check if click is on vertical-resizer (ромб) - don't resize, let it handle its own click
    const target = e.target || e.srcElement;
    if (target && target.closest('.month-nav-btn')) {
      return; // Month navigation click, not resize
    }
    if (target && (target.closest('.vertical-resizer') || target.classList.contains('vertical-resizer'))) {
      return; // Let vertical-resizer handle its own clicks
    }
  
  // Don't resize if clicking on scrollbar THUMB (but allow on track) - let thumb drag
  if (target && (target.closest('.custom-scrollbar-thumb') || target.classList.contains('custom-scrollbar-thumb'))) {
    return; // Let scrollbar thumb handle its own drag
  }
  
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  verticalResizeStartY = y;
  verticalResizeHasMoved = false;
  isDraggingResizer = true; // Start dragging
  
  window.addEventListener('mousemove', doResize);
  window.addEventListener('touchmove', doResize, { passive: false });
  window.addEventListener('mouseup', stopResize);
  window.addEventListener('touchend', stopResize);
};

const doResize = (e) => {
  if (!mainContentRef.value) return;
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  const distance = Math.abs(y - verticalResizeStartY);
  
  if (distance > CLICK_THRESHOLD) {
    verticalResizeHasMoved = true;
    const mainTop = mainContentRef.value.getBoundingClientRect().top;
    applyHeights(clampTimelineHeight(y - mainTop));
  }
};

const stopResize = (e) => {
  window.removeEventListener('mousemove', doResize);
  window.removeEventListener('touchmove', doResize);
  window.removeEventListener('mouseup', stopResize);
  window.removeEventListener('touchend', stopResize);
  
  // No toggleChartsExpansion - just stop resize
  // If user wants to toggle, they can use TimelineSwitcher arrows
  
  // Reset drag flag after a short delay to allow applyHeights to finish
  setTimeout(() => {
    isDraggingResizer = false;
  }, 100);
};

const toggleChartsExpansion = () => {
  isChartsExpanded.value = !isChartsExpanded.value;
  
  if (!mainContentRef.value) return;
  
  const headerTotalH = headerHeightPx.value + 15;
  const containerH = window.innerHeight - headerTotalH;
  
  if (isChartsExpanded.value) {
    // Expand: timeline gets default height, charts get remaining
    applyHeights(318);
  } else {
    // Collapse charts: timeline gets most space, charts get minimum
    const maxTimelineH = containerH - DIVIDER_H - GRAPH_MIN;
    applyHeights(maxTimelineH);
  }
};

// NEW: Chart height control handlers for TimelineSwitcher
const expandChartsMax = () => {
  console.log('[DEBUG] expandChartsMax called - should maximize timeline (chart DOWN)');
  // Maximize timeline (push charts down) - Arrow DOWN (▼)
  if (!mainContentRef.value) return;
  const headerTotalH = headerHeightPx.value + 15;
  const containerH = window.innerHeight - headerTotalH;
  const maxTimelineH = containerH - DIVIDER_H - GRAPH_MIN;
  applyHeights(maxTimelineH);
  isChartsExpanded.value = false;
};

const collapseChartsMax = () => {
  console.log('[DEBUG] collapseChartsMax called - should minimize timeline (chart UP)');
  // Minimize timeline (pull charts up) - Arrow UP (▲)
  applyHeights(TIMELINE_MIN);
  isChartsExpanded.value = true;
};

const centerCharts = () => {
  console.log('[DEBUG] centerCharts called - should reset to 318px');
  // Reset to default center position
  applyHeights(318);
  isChartsExpanded.value = true;
};
const updateScrollbarMetrics = () => {
  if (!customScrollbarTrackRef.value) return;
  const trackWidth = customScrollbarTrackRef.value.clientWidth || 0;
  const maxLeft = workspaceWindow.value.maxScrollLeft;
  if (maxLeft <= 0) { scrollbarThumbWidth.value = trackWidth; scrollbarThumbX.value = 0; return; }
  scrollbarThumbWidth.value = Math.min(trackWidth, Math.max(50, trackWidth * VISIBLE_COLS.value / Math.max(VISIBLE_COLS.value, totalDays.value)));
  scrollbarThumbX.value = (workspaceScrollLeft.value / maxLeft) * (trackWidth - scrollbarThumbWidth.value);
};
const scrollState = { isDragging: false, startX: 0, startThumbX: 0 };
const onScrollThumbMouseDown = (e) => { startDrag(e.clientX); };
const onScrollThumbTouchStart = (e) => { startDrag(e.touches[0].clientX); };
const startDrag = (clientX) => { scrollState.isDragging = true; scrollState.startX = clientX; scrollState.startThumbX = scrollbarThumbX.value; window.addEventListener('mousemove', onScrollThumbMove); window.addEventListener('mouseup', onScrollThumbEnd); window.addEventListener('touchmove', onScrollThumbTouchMove, { passive: false }); window.addEventListener('touchend', onScrollThumbEnd); document.body.style.userSelect = 'none'; document.body.style.cursor = 'grabbing'; };
const calculateScrollFromDrag = (clientX) => {
  if (!customScrollbarTrackRef.value || !workspaceScrollRef.value) return;
  const availableSpace = customScrollbarTrackRef.value.clientWidth - scrollbarThumbWidth.value;
  if (availableSpace <= 0) return;
  const nextX = Math.max(0, Math.min(scrollState.startThumbX + clientX - scrollState.startX, availableSpace));
  workspaceScrollRef.value.scrollLeft = (nextX / availableSpace) * workspaceWindow.value.maxScrollLeft;
  onWorkspaceScroll();
};
const onScrollThumbMove = (e) => { if (!scrollState.isDragging) return; calculateScrollFromDrag(e.clientX); };
const onScrollThumbTouchMove = (e) => { if (!scrollState.isDragging) return; e.preventDefault(); calculateScrollFromDrag(e.touches[0].clientX); };
const onScrollThumbEnd = () => { scrollState.isDragging = false; window.removeEventListener('mousemove', onScrollThumbMove); window.removeEventListener('mouseup', onScrollThumbEnd); window.removeEventListener('touchmove', onScrollThumbTouchMove); window.removeEventListener('touchend', onScrollThumbEnd); document.body.style.userSelect = ''; document.body.style.cursor = ''; };
const onTrackClick = (e) => { if (e.target.classList.contains('custom-scrollbar-thumb')) return; const trackRect = customScrollbarTrackRef.value.getBoundingClientRect(); const clickX = e.clientX - trackRect.left; const targetThumbX = clickX - (scrollbarThumbWidth.value / 2); const trackWidth = trackRect.width; const availableSpace = trackWidth - scrollbarThumbWidth.value; let newThumbX = Math.max(0, Math.min(targetThumbX, availableSpace)); const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value); const ratio = newThumbX / availableSpace; virtualStartIndex.value = Math.round(ratio * maxVirtual); rebuildVisibleDays(); updateScrollbarMetrics(); };

// 🔴 NEW: Показать скролл и скрыть через 1.5с
const showScrollbar = () => {
  if (!isScrollActive.value) {
    scrollbarVisible.value = false;
    return;
  }
  scrollbarVisible.value = true;
  if (scrollbarHideTimeout) clearTimeout(scrollbarHideTimeout);
  scrollbarHideTimeout = setTimeout(() => {
    scrollbarVisible.value = false;
  }, 1500);
};

const syncWorkspaceScrollToIndex = () => {
  const viewport = workspaceScrollRef.value;
  if (!viewport || !workspaceWidth.value) return;
  const target = isScrollActive.value ? virtualStartIndex.value * workspaceColumnWidth.value : 0;
  if (Math.abs(viewport.scrollLeft - target) > 0.5) viewport.scrollLeft = target;
  workspaceScrollLeft.value = viewport.scrollLeft;
};
const measureWorkspaceWidth = () => {
  const width = mainContentRef.value?.clientWidth || 0;
  if (!width || width === workspaceWidth.value) return;
  const position = workspaceColumnWidth.value ? workspaceScrollLeft.value / workspaceColumnWidth.value : virtualStartIndex.value;
  workspaceWidth.value = width;
  nextTick(() => {
    const viewport = workspaceScrollRef.value;
    if (!viewport) return;
    viewport.scrollLeft = isScrollActive.value ? position * workspaceColumnWidth.value : 0;
    onWorkspaceScroll();
  });
};
const onWorkspaceScroll = () => {
  const viewport = workspaceScrollRef.value;
  if (!viewport) return;
  workspaceScrollLeft.value = viewport.scrollLeft;
  if (isScrollActive.value && workspaceWindow.value.firstVisibleIndex !== virtualStartIndex.value) {
    virtualStartIndex.value = workspaceWindow.value.firstVisibleIndex;
    rebuildVisibleDays({ fromScroll: true });
  }
  updateScrollbarMetrics();
  showScrollbar();
};
watch([VISIBLE_COLS, isScrollActive, totalDays], () => nextTick(syncWorkspaceScrollToIndex));
// Auth can reveal the workspace seconds before data arrives. Measure its DOM
// immediately and observe loading-time resizes independently of API completion.
watch(mainContentRef, (element) => {
  resizeObserver?.disconnect();
  if (workspaceResizeFrame !== null) cancelAnimationFrame(workspaceResizeFrame);
  workspaceResizeFrame = null;
  if (!element) return;
  measureWorkspaceWidth();
  resizeObserver = new ResizeObserver(() => {
    // Apply layout writes on the next frame, outside ResizeObserver delivery.
    // Safari otherwise reports a resize loop during bootstrap or rotation.
    if (workspaceResizeFrame !== null) return;
    workspaceResizeFrame = requestAnimationFrame(() => {
      workspaceResizeFrame = null;
      if (mainContentRef.value !== element) return;
      measureWorkspaceWidth();
      if (!isDraggingResizer) {
        applyHeights(clampTimelineHeight(timelineHeightPx.value));
        updateScrollbarMetrics();
      }
    });
  });
  resizeObserver.observe(element);
}, { flush: 'post' });
let removeWorkspaceGestureListeners;
const centerToday = () => { scrollToMonthCenter(selectedMonthStart.value || new Date()); };
// OLD: onChangeView - controls both timeline AND forecast
const onChangeView = async (newView) => { const currentStartDate = visibleDays.value[0]?.date || new Date(today.value); viewMode.value = newView; await nextTick(); const msPerDay = 1000 * 60 * 60 * 24; const diffDays = Math.round((currentStartDate.getTime() - today.value.getTime()) / msPerDay); const newGlobalTodayIndex = (viewMode.value === '12d') ? CENTER_INDEX.value : Math.floor(totalDays.value / 2); let targetIndex = newGlobalTodayIndex + diffDays; const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value); targetIndex = Math.max(0, Math.min(targetIndex, maxVirtual)); virtualStartIndex.value = targetIndex; rebuildVisibleDays(); await nextTick(); setTimeout(() => { updateScrollbarMetrics(); recalcProjectionForCurrentView(); }, 50); };

// NEW: onChangeTimelineWidth - controls ONLY visual timeline width (no forecast recalc)
const onChangeTimelineWidth = async (newWidth) => {
  const currentStartDate = visibleDays.value[0]?.date || new Date(today.value);
  viewMode.value = newWidth;
  await nextTick();
  
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffDays = Math.round((currentStartDate.getTime() - today.value.getTime()) / msPerDay);
  const newGlobalTodayIndex = (viewMode.value === '11d') ? CENTER_INDEX.value : Math.floor(totalDays.value / 2);
  let targetIndex = newGlobalTodayIndex + diffDays;
  const maxVirtual = Math.max(0, totalDays.value - VISIBLE_COLS.value);
  targetIndex = Math.max(0, Math.min(targetIndex, maxVirtual));
  
  virtualStartIndex.value = targetIndex;
  rebuildVisibleDays();
  await nextTick();
  
  // Only update scrollbar - DO NOT recalculate projections
  updateScrollbarMetrics();
};
let previousHeaderColumns = getHeaderWidgetColumns({ width: window.innerWidth, height: window.innerHeight });
const onWindowResize = () => {
  const columns = getHeaderWidgetColumns({ width: window.innerWidth, height: window.innerHeight });
  if (mainStore.isHeaderExpanded && columns !== previousHeaderColumns) {
    headerHeightPx.value = Math.min(3, Math.ceil((mainStore.dashboardLayout.length + 2) / columns)) * 130 + 20;
  }
  previousHeaderColumns = columns;
  measureWorkspaceWidth();
  applyHeaderHeight(clampHeaderHeight(headerHeightPx.value));
  applyHeights(clampTimelineHeight(timelineHeightPx.value));
  updateScrollbarMetrics();
};
// Check for day change and re-center timeline on new today
const checkDayChange = async () => {
  const currentToday = initializeToday();
  if (!sameDay(currentToday, today.value)) {
    today.value = currentToday;
    const todayDay = getDayOfYear(today.value);
    mainStore.setToday(todayDay);
    
    if (mainStore.user && !mainStore.isAuthLoading) {
      // 🔥 Center timeline on new today
      centerToday();
      console.log('[Desktop] Day changed - centered on new today');
      // DO NOT recalc projection - it stays the same until user changes it
    }
  }
};
let dayChangeCheckerInterval = null;

const handleGlobalKeyDown = (event) => {
  if (event.key === 'Shift') {
    isShiftPressed.value = true;
  }

  if (event.key === 'Escape') {
    if (isTimelineSelecting.value) {
      detachTimelineSelectionListeners();
      isTimelineSelecting.value = false;
      timelineSelectionBox.value = null;
    }
    clearTimelineSelection();
    isContextMenuVisible.value = false;
  }
};

const handleGlobalKeyUp = (event) => {
  if (event.key === 'Shift') {
    isShiftPressed.value = false;
  }
};

// Global click handler to close context menu when clicking outside
const handleGlobalClick = (e) => {
  if (isContextMenuVisible.value) {
    const contextMenuEl = document.querySelector('.context-menu');
    if (contextMenuEl && !contextMenuEl.contains(e.target)) {
      isContextMenuVisible.value = false;
    }
  }

  const clickedSelectedChip = e.target.closest('.operation-chip[data-operation-id]');
  if (!clickedSelectedChip && !timelineGridRef.value?.contains(e.target)) {
    clearTimelineSelection();
  }
};

// Handler to close context menu when cursor leaves timeline area
const handleTimelineMouseLeave = (e) => {
  if (isContextMenuVisible.value) {
    // Check if cursor is moving into widgets or graphs area
    const relatedTarget = e.relatedTarget;
    if (!relatedTarget) {
      isContextMenuVisible.value = false;
      return;
    }
    
    // Don't close if moving to context menu itself
    const contextMenuEl = document.querySelector('.context-menu');
    if (contextMenuEl && contextMenuEl.contains(relatedTarget)) {
      return; // Moving to menu, keep it open
    }
    
    // Close if moving to header (widgets), graphs, or anywhere outside timeline
    const isMovingToTimeline = timelineGridRef.value?.contains(relatedTarget);
    if (!isMovingToTimeline) {
      isContextMenuVisible.value = false;
    }
  }
};
const captureBackgroundScreenshot = async () => {
    // Only capture if we are in a workspace context (simple check)
    // and if auth is valid.
    if (!mainStore.user) return;

    try {
        await nextTick();
        const homeLayout = document.querySelector('.home-layout');
        if (!homeLayout) return;

        // Capture logic
        const canvas = await html2canvas(homeLayout, {
             scale: 0.3, // Low res is fine for thumbnail
             useCORS: true,
             allowTaint: true,
             backgroundColor: '#1a1a1a', 
             ignoreElements: (element) => {
                 // Ignore modals if they happen to be open (though we run on mount mostly)
                 if (element.classList.contains('create-dialog-overlay')) return true;
                 // Don't capture the workspace modal itself if it happens to be open
                 if (element.classList.contains('workspace-dashboard-modal')) return true;
                 return false;
             }
        });

        const thumbnail = canvas.toDataURL('image/jpeg', 0.6);
        const wsId = mainStore.user.currentWorkspaceId;
        
        if (wsId && thumbnail) {
             await axios.post(`${API_BASE_URL}/workspaces/${wsId}/thumbnail`, 
                { thumbnail }, 
                { withCredentials: true }
             );
             // console.log('Background thumbnail captured');
        }
    } catch (e) {
        console.error('Background thumbnail capture failed', e);
    }
};

onMounted(async () => { 
    window.addEventListener('resize', onWindowResize);
    // Initialize theme
    document.documentElement.setAttribute('data-theme', currentTheme.value);
    
    await checkDayChange(); 
    dayChangeCheckerInterval = setInterval(() => {
      checkDayChange().catch((e) => console.warn('checkDayChange failed', e?.message || e));
    }, 60000); 
    await mainStore.checkAuth(); 
    if (mainStore.isAuthLoading || !mainStore.user) return; 
    
    // 🟢 Auto-accept pending invite after login
    const pendingInviteToken = sessionStorage.getItem('pendingInviteToken');
    if (pendingInviteToken) {
        try {
            console.log('🔗 Auto-accepting pending invite...');
            sessionStorage.removeItem('pendingInviteToken');
            
            // Accept the invite
            await axios.post(
                `${API_BASE_URL}/workspace-invite/${pendingInviteToken}/accept`,
                {},
                { withCredentials: true }
            );
            
            console.log('✅ Invite accepted, reloading to switch workspace...');
            // Reload to switch to the shared workspace
            window.location.reload();
            return; // Stop initialization, reload will handle it
        } catch (err) {
            console.error('Failed to auto-accept invite:', err);
            // Continue with normal initialization
        }
    }
    
    mainStore.startAutoRefresh(); 
    await nextTick(); 
    await mainStore.fetchAllEntities(); 
    await setMonthRange(new Date());
    const todayDay = getDayOfYear(today.value); 
    mainStore.setToday(todayDay); 
    generateVisibleDays(); 
    await nextTick(); 
    measureWorkspaceWidth();
    centerToday(); 
    await nextTick(); 
    applyHeaderHeight(clampHeaderHeight(headerHeightPx.value)); 
    const initialTop = (timelineGridRef.value && timelineGridRef.value.style.height) ? parseFloat(timelineGridRef.value.style.height) : timelineHeightPx.value; 
    applyHeights(clampTimelineHeight(initialTop)); 
    isWorkspaceInitializing.value = false;
    
    // Attach resize handlers to divider-wrapper (for top/bottom edge dragging)
    if (dividerWrapperRef.value) {
      dividerWrapperRef.value.addEventListener('mousedown', initResize);
      dividerWrapperRef.value.addEventListener('touchstart', initResize, { passive: false });
    } 
    if (headerResizerRef.value) { headerResizerRef.value.addEventListener('mousedown', initHeaderResize); headerResizerRef.value.addEventListener('touchstart', initHeaderResize, { passive: false }); } 
    if (timelineGridRef.value) { 
      timelineGridRef.value.addEventListener('mousedown', handleTimelineMouseDownCapture, true);
      timelineGridRef.value.addEventListener('mouseleave', handleTimelineMouseLeave);
    } 
    if (workspaceScrollRef.value) {
      const tapGuard = createGraphGestureGuard({ onDismiss: () => {
        isContextMenuVisible.value = false;
        markContextMenuSuppressed();
      } });
      removeWorkspaceGestureListeners = bindGraphGestureGuard(tapGuard, workspaceScrollRef.value, { guardClicks: true });
    }
    
    // Add global click listener to close context menu when clicking outside
    document.addEventListener('click', handleGlobalClick);
    window.addEventListener('keydown', handleGlobalKeyDown);
    window.addEventListener('keyup', handleGlobalKeyUp);
    
    updateScrollbarMetrics(); 

    // Timeline is now initialized by setMonthRange in onMounted (line 1458)
    // No need to call setProjectionToEndOfMonth - it would overwrite timeline range

    // 🟢 Delay background snapshot significantly to let UI settle
    setTimeout(() => {
        captureBackgroundScreenshot();
    }, 2000);
});
onBeforeUnmount(() => {
  removeWorkspaceGestureListeners?.();
  if (dayChangeCheckerInterval) {
    clearInterval(dayChangeCheckerInterval);
    dayChangeCheckerInterval = null;
  }

  mainStore.stopAutoRefresh();

  if (dividerWrapperRef.value) {
    dividerWrapperRef.value.removeEventListener('mousedown', initResize);
    dividerWrapperRef.value.removeEventListener('touchstart', initResize);
  }
  if (resizerRef.value) {
    resizerRef.value.removeEventListener('mousedown', initResize);
    resizerRef.value.removeEventListener('touchstart', initResize);
  }
  if (headerResizerRef.value) {
    headerResizerRef.value.removeEventListener('mousedown', initHeaderResize);
    headerResizerRef.value.removeEventListener('touchstart', initHeaderResize);
  }
  if (timelineGridRef.value) {
    timelineGridRef.value.removeEventListener('mousedown', handleTimelineMouseDownCapture, true);
    timelineGridRef.value.removeEventListener('mouseleave', handleTimelineMouseLeave);
  }

  window.removeEventListener('resize', onWindowResize);
  document.removeEventListener('click', handleGlobalClick);
  window.removeEventListener('keydown', handleGlobalKeyDown);
  window.removeEventListener('keyup', handleGlobalKeyUp);
  detachTimelineSelectionListeners();

  resizeObserver?.disconnect();
  resizeObserver = null;
  if (workspaceResizeFrame !== null) cancelAnimationFrame(workspaceResizeFrame);
  workspaceResizeFrame = null;
});

// --- Transfer, Retail, Refund Handlers ---
const handleTransferSave = async ({ mode, id, data }) => { 
    handleCloseTransferPopup(); 
    try { 
        if (mode === 'create') { 
            if (data.cellIndex === undefined) { 
                const dateKey = mainStore._getDateKey(new Date(data.date)); 
                data.cellIndex = await mainStore.getFirstFreeCellIndex(dateKey); 
            } 
            await mainStore.createTransfer(data); 
        } else if (mode === 'edit') { 
            await mainStore.updateTransfer(id, data); 
        } 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка сохранения перевода'); } 
};

const handleWithdrawalSave = async ({ mode, id, data }) => { 
    isWithdrawalPopupVisible.value = false; 
    try { 
        if (mode === 'create') { 
            if (data.cellIndex === undefined) { 
                const dateKey = mainStore._getDateKey(new Date(data.date)); 
                data.cellIndex = await mainStore.getFirstFreeCellIndex(dateKey); 
            } 
            await mainStore.createEvent(data); 
        } else { 
            await mainStore.updateOperation(id, data); 
        } 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка сохранения вывода'); } 
};

const handleRetailSave = async ({ id, data }) => { 
    isRetailPopupVisible.value = false; 
    try { 
        const pId = data.projectId || (data.projectIds && data.projectIds.length > 0 ? data.projectIds[0] : null);
        await mainStore.updateOperation(id, { 
            amount: -Math.abs(data.amount), 
            projectId: pId,
            date: new Date(data.date) 
        }); 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { 
        alert('Ошибка сохранения списания: ' + e.message); 
    } 
};

const handleRetailClosure = async (payload) => {
    try {
        const pId = payload.projectId || (payload.projectIds && payload.projectIds.length > 0 ? payload.projectIds[0] : null);
        await mainStore.closeRetailDaily(payload.amount, new Date(payload.date), pId);
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка: ' + e.message); }
};

const handleRetailDelete = async (op) => { 
    isRetailPopupVisible.value = false; 
    try { 
        await mainStore.deleteOperation(op); 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка удаления'); } 
};

const handleRefundSave = async ({ mode, id, data }) => { 
    isRefundPopupVisible.value = false; 
    try { 
        if (mode === 'create') await mainStore.createEvent(data); 
        else await mainStore.updateOperation(id, data); 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка сохранения возврата'); } 
};

const handleRefundDelete = async (op) => { 
    isRefundPopupVisible.value = false; 
    try { 
        await mainStore.deleteOperation(op); 
        // 🟢 FIX: Убрана перезагрузка loadCalculationData
    } catch (e) { alert('Ошибка удаления'); } 
};
</script>

<template>
  <div v-if="mainStore.isAuthLoading" class="loading-screen"><div class="spinner"></div><p>Проверка сессии...</p></div>
  <div v-else-if="!mainStore.user" class="login-screen"><div class="login-box"><h1>Управляйте финансами легко INDEX12.COM</h1><a :href="googleAuthUrl" class="google-login-button">Войти через Google</a><a v-if="isLocalhost" :href="devAuthUrl" class="dev-login-button">Тестовый вход (Localhost)</a></div></div>
  <div v-else class="home-layout" :class="{ 'theme-settings-open': showThemeSettings }" @click="closeAllMenus">
    <!-- 🟢 NEW: Hide header (widgets) for timeline-only users -->
    <header v-if="!mainStore.isTimelineOnly" class="home-header" ref="homeHeaderRef"><TheHeader ref="theHeaderRef" /></header>
    <div class="header-resizer" :class="{ 'expanded': isHeaderTall }" v-if="!mainStore.isTimelineOnly" ref="headerResizerRef"></div>
    <div class="home-body" :style="{ '--timeline-height': timelineHeightPx + 'px', '--divider-height': DIVIDER_H + 'px' }">
      <aside class="home-left-panel">
        <div class="timeline-spacer">
          <!-- Column count switcher buttons -->
          <div class="column-switcher-container">
            <button 
              class="column-switcher-btn" 
              :class="{ 'active': VISIBLE_COLS === 7 }"
              @click="setColumnCount(7)"
              title="7 дней"
            >
              7д
            </button>
            <button 
              class="column-switcher-btn" 
              :class="{ 'active': VISIBLE_COLS === 11 }"
              @click="setColumnCount(11)"
              title="11 дней"
            >
              11д
            </button>
            <button 
              class="column-switcher-btn" 
              :class="{ 'active': VISIBLE_COLS === 21 }"
              @click="setColumnCount(21)"
              title="21 день"
            >
              21д
            </button>
            <button
              class="column-switcher-btn"
              :class="{ 'active': isFullMonthButtonActive }"
              @click="setFullMonthColumnCount"
              :title="`Полный месяц (${fullMonthButtonLabel})`"
            >
              {{ fullMonthButtonLabel }}
            </button>
          </div>
        </div>
        <div class="divider-placeholder"></div>
        <button class="employee-chat-launcher" type="button" :aria-label="teamChat.open ? 'Скрыть чат сотрудников' : 'Открыть чат сотрудников'" title="Чат сотрудников" :aria-expanded="teamChat.open" @click.stop="teamChat.open ? (teamChat.open = false) : teamChat.show()"><UiIcon name="chat"/><span v-if="teamChat.unread||teamChat.pending.length||teamChat.actionable" class="team-unread">{{teamChat.unread+teamChat.pending.length+teamChat.actionable}}</span></button>
        <YAxisPanel :yLabels="yAxisLabels" ref="yAxisPanelRef" class="y-axis-wrapper-flex" />
      </aside>
      <main class="home-main-content" ref="mainContentRef" data-graph-workspace :aria-busy="isDataLoading">
        <div class="workspace-scroll-viewport" ref="workspaceScrollRef" @scroll.passive="onWorkspaceScroll"
          tabindex="0" role="region" aria-label="Рабочая область: операции, график и итоги по дням">
        <div class="workspace-scroll-content" :style="workspaceContentStyle">
        <div
          class="timeline-grid-wrapper"
          :class="{
            'analyst-readonly': mainStore.workspaceRole === 'analyst',
            'selection-armed': isShiftPressed,
            'selection-active': isTimelineSelecting
          }"
          ref="timelineGridRef"
          @dragover="onContainerDragOver"
          @dragleave="onContainerDragLeave"
        >
          <div v-if="isDataLoading" class="section-loading-overlay" :style="workspaceLoadingStyle">
            <div class="spinner-small"></div>
          </div>
          <div
            v-if="timelineSelectionBox"
            class="timeline-selection-box"
            :style="{
              left: `${timelineSelectionBox.left}px`,
              top: `${timelineSelectionBox.top}px`,
              width: `${timelineSelectionBox.width}px`,
              height: `${timelineSelectionBox.height}px`
            }"
          ></div>
        <div class="timeline-grid-content" ref="timelineGridContentRef" :class="{ 'month-transition': monthTransitioning }" :style="{ ...workspacePaneStyle, gridTemplateColumns: timelineGridTemplateColumns }"><DayColumn v-for="day in workspaceDays" :key="day.id" :date="day.date" :isToday="day.isToday" :isTomorrow="day.isTomorrow" :dayOfYear="day.dayOfYear" :dateKey="day.dateKey" :columnCount="VISIBLE_COLS" :compact-amounts="compactAmounts" :selected-operation-ids="selectedOperationIds" :selection-mode-active="isTimelineSelecting" @add-operation="(event, cellIndex) => openContextMenu(day, event, cellIndex)" @edit-operation="handleEditOperation" @drop-operation="handleOperationDrop" /></div>
        </div>
        <!-- 🟢 UPDATED: vertical-resizer now contains TimelineSwitcher -->
        <div class="divider-wrapper" ref="dividerWrapperRef" :style="{ width: workspaceWidth ? `${workspaceWidth}px` : '100%' }">
          <div class="month-nav">
            <button class="month-nav-btn left" @click="goPrevMonth" title="Предыдущий месяц">←</button>
            <div class="month-label">{{ prevMonthLabel }}</div>
          </div>

          <div v-if="isScrollActive" class="custom-scrollbar-track" ref="customScrollbarTrackRef" @mouseenter="showScrollbar" @mouseleave="() => { if (!scrollState.isDragging) showScrollbar(); }"><div class="custom-scrollbar-thumb" :class="{ 'visible': scrollbarVisible }" :style="{ width: scrollbarThumbWidth + 'px', transform: `translateX(${scrollbarThumbX}px)` }" @mousedown.stop="onScrollThumbMouseDown" @touchstart.stop="onScrollThumbTouchStart"></div></div>

          <!-- Center: vertical resizer with TimelineSwitcher (chart height controls only) -->
          <div class="month-nav center">
            <div v-if="!mainStore.isTimelineOnly" class="vertical-resizer" :class="{ 'collapsed': !isChartsExpanded }" ref="resizerRef"><TimelineSwitcher @change-timeline-width="onChangeTimelineWidth" @expand-charts-max="expandChartsMax" @collapse-charts-max="collapseChartsMax" @center-charts="centerCharts" /></div>
          </div>

          <div class="month-nav">
            <div class="month-label">{{ nextMonthLabel }}</div>
            <button class="month-nav-btn right" @click="goNextMonth" title="Следующий месяц">→</button>
          </div>
        </div>
        <!-- 🟢 NEW: Hide graphs for timeline-only users -->
        <div v-if="!mainStore.isTimelineOnly" class="graph-area-wrapper" ref="graphAreaRef">
          <div v-if="isDataLoading" class="section-loading-overlay" :style="workspaceLoadingStyle">
            <div class="spinner-small"></div>
          </div>
          <GraphRenderer
            v-if="workspaceDays.length && workspaceWidth"
            :visibleDays="workspaceDays"
            :style="workspacePaneStyle"
            :animate="false"
            :columnCount="VISIBLE_COLS" :compact-amounts="compactAmounts"
            :columnTemplate="timelineGridTemplateColumns"
            :enableColumnExpand="false"
            :expandedColumnIndex="-1"
            @update:yLabels="yAxisLabels = $event"
            class="graph-renderer-content"
          />
          <div class="summaries-container"></div>
        </div>
        </div>
        </div>
      </main>
      <aside class="home-right-panel">
        <!-- Top buttons group -->
        <div class="right-panel-top">
          <!-- 🟢 NEW: Hide expand button for timeline-only -->
          <button
            v-if="!mainStore.isTimelineOnly"
            class="icon-btn header-expand-btn"
            :class="{ 'active': mainStore.isHeaderExpanded }"
            @click="mainStore.toggleHeaderExpansion"
            :data-tooltip="mainStore.isHeaderExpanded ? 'Свернуть хедер' : 'Показать все виджеты'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
          </button>

          <!-- 🟢 NEW: Hide import/export for timeline-only -->
          <button v-if="!mainStore.isTimelineOnly" class="icon-btn import-export-btn" @click="showImportModal = true" data-tooltip="Журнал операций" aria-label="Журнал операций">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="5" y="3" width="15" height="18" rx="2" /><path d="M3 7h4M3 12h4M3 17h4M10 7h6M10 12h6M10 17h4" />
            </svg>
          </button>

          <!-- 🟢 NEW: Hide graph button for timeline-only -->
          <button v-if="!mainStore.isTimelineOnly" class="icon-btn graph-btn" @click="showGraphModal = true" data-tooltip="Графики">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
          </button>

          <!-- 🆕 NEW: Editor Modal Button -->
          <button v-if="!mainStore.isManager" class="icon-btn edit-btn" @click="showEditorModal = true" data-tooltip="Редактор кошельков">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>

          <!-- 🟢 NEW: Unified Workspace/Project Dashboard Button (Admin only) -->
          <button
            v-if="mainStore.isAdmin"
            class="icon-btn workspace-dashboard-btn"
            @click="showWorkspaceModal = true"
            data-tooltip="Рабочие области"
            aria-label="Рабочие области"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"></path>
            </svg>
          </button>

          <!-- 🆕 NEW: Theme Toggle Button -->
          <button class="icon-btn theme-toggle-btn" @click="toggleTheme" :data-tooltip="currentTheme === 'dark' ? 'Светлая тема' : 'Темная тема'">
            <svg v-if="currentTheme === 'dark'" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          </button>

          <button
            v-if="!mainStore.isManager"
            class="icon-btn contractor-editor-btn"
            @click="showContractorEditorModal = true"
            data-tooltip="Редактор контрагентов"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </button>

          <!-- 🆕 NEW: Payment Receipt Generator Button -->
          <button 
            v-if="!mainStore.isTimelineOnly"
            class="icon-btn receipt-btn" 
            @click="showReceiptModal = true" 
            data-tooltip="Генератор квитанций"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </button>
          <button v-if="mainStore.isAdmin" class="icon-btn" type="button" data-tooltip="Календарь задач" aria-label="Открыть календарь задач" @click="showBusinessCalendar = true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2"/></svg>
          </button>
          <button class="icon-btn" type="button" data-tooltip="Файлы" aria-label="Открыть файлы" @click="teamChat.openFileWindow()"><UiIcon name="folder"/></button>
          <button class="icon-btn codex-btn" :class="{ active: showCodex }" type="button"
            data-tooltip="Codex" aria-label="Открыть чат Codex" :aria-expanded="showCodex" aria-controls="codex-chat-window" @click="showCodex = !showCodex; if (showCodex) showThemeSettings = false">
            <CodexIcon />
          </button>
          <button class="icon-btn theme-settings-btn" :class="{ active: showThemeSettings }" type="button" data-tooltip="Оформление"
            aria-label="Настройки оформления" :aria-expanded="showThemeSettings" aria-controls="theme-settings-panel" @click="toggleThemeSettings">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3" fill="var(--right-panel-bg)"/><circle cx="15" cy="17" r="3" fill="var(--right-panel-bg)"/></svg>
          </button>
          <button class="icon-btn change-history-btn" :class="{active:showChangeHistory}" type="button" data-tooltip="История изменений" aria-label="История изменений" :aria-expanded="showChangeHistory" @click="showChangeHistory=!showChangeHistory"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2.6 7M3 4v7h7M12 7v5l3 2"/></svg></button>
        </div>

        <!-- Bottom buttons group -->
        <div class="right-panel-bottom">
          <button class="icon-btn about-btn" @click="showAboutModal = true" data-tooltip="О сервисе">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </button>

          <div class="user-profile-widget">
            <button class="user-profile-button" ref="userButtonRef" @click="toggleUserMenu">
              <img :src="mainStore.user.avatarUrl" alt="avatar" class="user-avatar" v-if="mainStore.user.avatarUrl" />
              <div class="user-avatar-placeholder" v-else>{{ mainStore.user.name ? mainStore.user.name[0].toUpperCase() : '?' }}</div>
              <span class="user-name">{{ mainStore.user.name }}</span>
            </button>
          </div>
        </div>
      </aside>

    </div>
    <CellContextMenu v-if="isContextMenuVisible" :style="contextMenuPosition" @select="handleContextMenuSelect" />
    <div v-if="showUserMenu" class="user-menu" :style="userMenuPosition" @click.stop ><button class="user-menu-item" disabled title="В разработке">Настройки</button><a class="user-menu-item" :href="`${baseUrlCalculated}/mcp/setup`" target="_blank" rel="noopener">Подключить ChatGPT</a><button class="user-menu-item" @click="handleLogout">Выйти</button></div>
    
    <!-- 🟢 FIX: Передаем $event (объект операции) в обработчик удаления, так как переменная operationToEdit может быть уже очищена событием close -->
    <IncomePopup 
        v-if="isIncomePopupVisible" 
        :date="selectedDay ? selectedDay.date : new Date()" 
        :cellIndex="selectedDay ? selectedCellIndex : 0" 
        :operation-to-edit="operationToEdit" 
        :min-allowed-date="minDateFromProjection" 
        :max-allowed-date="maxDateFromProjection" 
        @close="handleClosePopup" 
        @save="handleOperationSave"
        @operation-deleted="handleOperationDelete($event)"

    />

    <ExpensePopup 
        v-if="isExpensePopupVisible" 
        :date="selectedDay ? selectedDay.date : new Date()" 
        :cellIndex="selectedDay ? selectedCellIndex : 0" 
        :operation-to-edit="operationToEdit" 
        :min-allowed-date="minDateFromProjection" 
        :max-allowed-date="maxDateFromProjection"
        @close="handleClosePopup" 
        @save="handleOperationSave"
        @operation-deleted="handleOperationDelete($event)"
    />

    <TransferPopup v-if="isTransferPopupVisible" :date="selectedDay ? selectedDay.date : new Date()" :cellIndex="selectedDay ? selectedCellIndex : 0" :transferToEdit="operationToEdit" :min-allowed-date="minDateFromProjection" :max-allowed-date="maxDateFromProjection" @close="handleCloseTransferPopup" @save="handleTransferSave" @operation-deleted="handleOperationDelete" />

    <RetailClosurePopup v-if="isRetailPopupVisible" :operation-to-edit="operationToEdit" @close="isRetailPopupVisible = false" @confirm="handleRetailClosure" @save="handleRetailSave" @delete="handleRetailDelete" />
    <RefundPopup v-if="isRefundPopupVisible" :operation-to-edit="operationToEdit" @close="isRefundPopupVisible = false" @save="handleRefundSave" @delete="handleRefundDelete" />

    <ImportExportModal v-if="showImportModal" @close="showImportModal = false" @import-complete="handleImportComplete" />
    <GraphModal v-if="showGraphModal" @close="showGraphModal = false" />
    <AboutModal v-if="showAboutModal" @close="showAboutModal = false" />
    <BusinessCalendar v-if="showBusinessCalendar && mainStore.isAdmin" @close="showBusinessCalendar = false" />
    <EditorModal v-if="showEditorModal && !mainStore.isManager" @close="showEditorModal = false" />
    <ContractorEditorModal v-if="showContractorEditorModal && !mainStore.isManager" @close="showContractorEditorModal = false" />
    <!-- 🟢 Unified Workspace/Project Dashboard Modal -->
    <WorkspaceDashboardModal v-if="showWorkspaceModal" @close="showWorkspaceModal = false" />
    
    <!-- 🆕 NEW: Payment Receipt Generator -->
    <PaymentReceiptModal v-if="showReceiptModal" @close="showReceiptModal = false" />
    <CodexChatWindow :open="showCodex" :api-base-url="API_BASE_URL" @open="showCodex = true; showThemeSettings = false" @close="showCodex = false" />
    <ChangeHistoryPanel v-if="showChangeHistory" @close="showChangeHistory=false" />
    <ThemeSettingsPanel :open="showThemeSettings" @close="showThemeSettings = false" />

  </div>
</template>

<style scoped>
/* (Стили без изменений) */
.loading-screen { width: 100vw; height: 100vh; height: 100dvh; display: flex; align-items: center; justify-content: center; flex-direction: column; background-color: var(--color-background); color: var(--color-text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
.spinner { width: 40px; height: 40px; border: 4px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 20px; }
@keyframes spin { to { transform: rotate(360deg); } }

/* 🟢 Loading overlays for timeline and graphs */
.section-loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-background);
  backdrop-filter: blur(4px);
  z-index: 100;
  pointer-events: none;
}

.spinner-small {
  width: 28px;
  height: 28px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.login-screen { width: 100vw; height: 100vh; height: 100dvh; display: flex; align-items: center; justify-content: center; padding: 1rem; box-sizing: border-box; background-color: var(--color-background); }
.login-box { width: 100%; max-width: 500px; padding: 2.5rem 2rem; background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: 12px; text-align: center; box-shadow: 0 10px 30px rgba(0, 0, 0, 0. 3); }
.login-box h1 { color: var(--color-heading); font-size: 1.75rem; font-weight: 600; line-height: 1.3; margin-bottom: 1rem; }
.login-box p { color: var(--color-text); font-size: 1rem; line-height: 1.5; opacity: 0.8; margin-bottom: 2.5rem; }
.google-login-button { display: inline-flex; align-items: center; justify-content: center; padding: 12px 24px; background-color: #ffffff; color: #333333; border: 1px solid #ddd; border-radius: 8px; font-size: 1rem; font-weight: 600; text-decoration: none; cursor: pointer; transition: background-color 0.2s, box-shadow 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.05); width: 100%; box-sizing: border-box; }
.google-login-button:hover { background-color: #f9f9f9; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
.dev-login-button { display: inline-flex; align-items: center; justify-content: center; padding: 12px 24px; background-color: #333; color: #fff; border: 1px solid #555; border-radius: 8px; font-size: 1rem; font-weight: 600; text-decoration: none; cursor: pointer; transition: background-color 0.2s; margin-top: 10px; width: 100%; box-sizing: border-box; }
.dev-login-button:hover { background-color: #444; }

.user-profile-button { 
  display: flex; 
  align-items: center; 
  justify-content: center;
  width: 32px;
  height: 32px;
  background: var(--color-background-soft); 
  border: 1px solid var(--color-border); 
  border-radius: 50%; 
  padding: 0;
  cursor: pointer; 
  transition: background-color 0.2s, border-color 0.2s; 
  flex-shrink: 0;
}
.user-profile-button:hover { background-color: var(--color-background-mute); border-color: var(--color-border-hover); }
.user-avatar { 
  width: 32px; 
  height: 32px; 
  border-radius: 50%; 
  object-fit: cover; 
}
.user-avatar-placeholder { 
  width: 32px; 
  height: 32px; 
  border-radius: 50%; 
  background-color: var(--color-primary); 
  color: #fff; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  font-weight: 600; 
  font-size: 14px; 
}
.user-name { display: none; /* Скрыт в узкой панели */ }
.user-menu { position: fixed; width: 180px; background: var(--color-background-soft); border: 1px solid var(--color-border); border-radius: 8px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); z-index: 2000; overflow: hidden; }
.user-menu-item { display: block; width: 100%; padding: 10px 12px; background: none; border: none; border-bottom: 1px solid var(--color-border); color: var(--color-text); cursor: pointer; text-align: left; font-size: 14px; text-decoration: none; box-sizing: border-box; }
.user-menu-item:last-child { border-bottom: none; }
.user-menu-item:hover { background-color: var(--color-background-mute); }
.user-menu-item:disabled { color: var(--color-text-mute); cursor: not-allowed; background: none; }
.home-layout { display: flex; flex-direction: column; height: 100vh; height: 100dvh; width: 100%; overflow: hidden; background-color: var(--color-background); }
.home-layout.theme-settings-open { width:calc(100% - clamp(280px,30vw,350px)); }
@media(max-width:699px) { .home-layout.theme-settings-open { width:100%; height:52dvh; } }
.home-header { flex-shrink: 0; z-index: 100; background-color: var(--color-background); display: flex; height: 130px; transition: height 0.3s ease; }
.header-resizer { 
  flex-shrink: 0; 
  height: 15px; 
  background: var(--header-resizer-bg); 
  border-top: 1px solid var(--header-resizer-border); 
  border-bottom: 1px solid var(--header-resizer-border); 
  cursor: row-resize; 
  position: relative; 
  z-index: 50; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
}
.header-resizer:hover { border-top: 1px solid var(--header-resizer-border-hover); }
.header-resizer::before { 
  content: ''; 
  display: block; 
  width: 0; 
  height: 0; 
  border-left: 9px solid transparent; 
  border-right: 9px solid transparent; 
  border-top: 12px solid var(--header-resizer-dot-bg); 
  opacity: 0.6; 
  transition: opacity 0.2s, transform 0.2s; 
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3)); 
}
.header-resizer:hover::before { opacity: 1; }
/* Rotate triangle when expanded (header is expanded, so triangle points up to collapse) */
.header-resizer.expanded::before { transform: rotate(180deg) scale(1.1); }
.home-body { display: flex; flex-grow: 1; overflow: hidden; min-height: 0; }
.home-left-panel { position:relative; width: 60px; flex-shrink: 0; overflow: hidden; display: grid; grid-template-rows: var(--timeline-height, 318px) var(--divider-height, 28px) 1fr; background: var(--divider-wrapper-bg); border-right: 1px solid var(--color-border); }
.timeline-spacer { width: 100%; height: 100%; align-items: center; justify-content: center; }

.column-switcher-container {
  display: flex;
  flex-direction: column;
  gap: 0;
  align-items: stretch;
  justify-content: stretch;
  height: 100%;
  padding: 8px;
}
.employee-chat-launcher{position:absolute;z-index:45;left:12px;bottom:16px;width:36px;height:36px;display:grid;place-items:center;border:1px solid var(--color-border);border-radius:8px;padding:0;background:var(--color-background-soft);color:var(--color-text);cursor:pointer}.employee-chat-launcher :deep(svg){width:20px;height:20px}.employee-chat-launcher:focus-visible{outline:2px solid var(--color-primary);outline-offset:2px}.team-unread{position:absolute;top:-6px;right:-6px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:var(--color-primary);color:white;font:10px/16px sans-serif;box-sizing:border-box}
.y-axis-wrapper-flex { width: 100%; height: 100%; }
.home-right-panel { 
  width: 60px; 
  flex-shrink: 0; 
  background-color: var(--right-panel-bg); 
  border-left: 1px solid var(--right-panel-border); 
  scrollbar-width: none; 
  -ms-overflow-style: none; 
  
  /* Flexbox layout */
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8px 0;
}
.home-right-panel::-webkit-scrollbar { display: none; }

/* Top buttons group */
.right-panel-top {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
}

/* Bottom buttons group */
.right-panel-bottom {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 0 8px 8px 8px;
}

/* Base icon button styles */
.icon-btn { 
  background: var(--color-background-soft); 
  border: 1px solid var(--color-border); 
  border-radius: 50%; 
  width: 32px; 
  height: 32px; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer; 
  color: var(--color-text); 
  padding: 0; 
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
  flex-shrink: 0;
  position: relative;
}

.icon-btn:hover { 
  background: var(--color-background-mute); 
  border-color: var(--color-border-hover);
}

/* Custom tooltip - bright, instant, left-side */
.icon-btn[data-tooltip]::before {
  content: attr(data-tooltip);
  position: absolute;
  right: 100%;
  top: 50%;
  transform: translateY(-50%);
  margin-right: 8px;
  padding: 6px 12px;
  background: var(--color-primary, #007AFF);
  color: white;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  border-radius: 6px;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 10000;
}

.icon-btn[data-tooltip]:hover::before {
  opacity: 1;
  transition: opacity 0ms;
}

/* 🟢 Green highlight when period filter is active */
.icon-btn.filter-active {
  background-color: rgba(52, 199, 89, 0.15);
  border-color: #34c759;
  color: #34c759;
}

.icon-btn.filter-active:hover {
  background-color: rgba(52, 199, 89, 0.25);
}

.icon-btn svg { 
  width: 18px; 
  height: 18px; 
  stroke: currentColor; 
}

/* Active state for expand button */
.header-expand-btn.active { 
  color: var(--color-primary); 
  border-color: var(--color-primary); 
  background: rgba(52, 199, 89, 0.1); 
}

/* About button special styling */
.about-btn { 
  background: var(--color-primary); 
  border: 1px solid var(--color-primary); 
  color: #ffffff; 
  box-shadow: 0 4px 10px rgba(52, 199, 89, 0.4); 
}

.about-btn:hover { 
  background: #28a745; 
  border-color: #28a745; 
}

/* User profile widget */
.user-profile-widget { 
 
  padding: 0;
}
.home-main-content { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }
.workspace-scroll-viewport { flex: 1; min-height: 0; width: 100%; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; overscroll-behavior-x: contain; }
.workspace-scroll-viewport::-webkit-scrollbar { display: none; }
.workspace-scroll-viewport:focus-visible { outline: 2px solid var(--color-primary); outline-offset: -2px; }
.workspace-scroll-content { min-width: 100%; height: 100%; display: flex; flex-direction: column; }
.timeline-grid-wrapper { position: relative; height: var(--timeline-height, 318px); flex-shrink: 0; overflow-x: hidden; overflow-y: auto; border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border); scrollbar-width: none; -ms-overflow-style: none; touch-action: pan-x pan-y; transition: height 0.12s ease; }
.timeline-grid-wrapper.selection-armed { cursor: crosshair; }
.timeline-grid-wrapper.selection-active {
  cursor: crosshair;
}
.timeline-grid-wrapper.selection-active .timeline-grid-content,
.timeline-grid-wrapper.selection-active .hour-cell,
.timeline-grid-wrapper.selection-active .operation-chip {
  user-select: none;
}
.timeline-selection-box {
  position: absolute;
  z-index: 35;
  border: 1px solid rgba(90, 170, 255, 0.95);
  background: rgba(90, 170, 255, 0.18);
  box-shadow: 0 0 0 1px rgba(90, 170, 255, 0.08);
  pointer-events: none;
  border-radius: 8px;
}

/* 🟢 NEW: Full height timeline for timeline-only users */
.home-main-content:has(.graph-area-wrapper[style*="display: none"]) .timeline-grid-wrapper,
.home-main-content:not(:has(.graph-area-wrapper)) .timeline-grid-wrapper {
  height: 100%;
  flex: 1;
}
.timeline-grid-wrapper::-webkit-scrollbar { display: none; }

/* Analyst read-only mode: prevent all interactions on timeline */
.timeline-grid-wrapper.analyst-readonly {
  pointer-events: none;
  cursor: not-allowed;
  opacity: 0.9;
}
.timeline-grid-wrapper.analyst-readonly * {
  cursor: not-allowed !important;
}

.timeline-grid-content { display: grid; width: 100%; min-height: 100%; transition: transform 0.3s ease, opacity 0.3s ease; }
.timeline-grid-content.month-transition { transform: translateY(-6px); opacity: 0.9; }
/* Sticky creates a stacking context: raise the divider so its switcher can overlap both work areas. */
.divider-wrapper { flex-shrink: 0; height: var(--divider-height, 28px); background-color: var(--divider-wrapper-bg); border-bottom: 1px solid var(--divider-wrapper-border); position: sticky; z-index: 40; left: 0; display: flex; align-items: center; gap: 12px; padding: 0 12px; box-sizing: border-box; cursor: row-resize; }
.divider-wrapper .month-label { flex: 0 0 auto; font-weight: 600; font-size: 11px; text-transform: capitalize; color: var(--color-text); line-height: 1; }
.month-nav { display: inline-flex; align-items: center; gap: 4px; width: 140px; justify-content: center; }
.month-nav.center { flex: 1; justify-content: center; }
.month-nav-btn { width: 18px; height: 18px; border-radius: 6px; border: 1px solid var(--color-border); background: var(--color-background-soft); color: var(--color-text); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; transition: all 0.2s; font-size: 12px; padding: 0; }
.month-nav-btn:hover { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
.month-nav-btn:active { transform: scale(0.96); }

.column-switcher-btn { 
  flex: 1;
  width: 100%;
  padding: 0;
  margin: 4px 0;
  border-radius: 4px; 
  border: 1px solid var(--color-border); 
  background: transparent; 
  color: var(--color-text); 
  cursor: pointer; 
  display: inline-flex; 
  align-items: center; 
  justify-content: center; 
  transition: all 0.15s; 
  font-size: 14px; 
  font-weight: 500;
  opacity: 0.6;
}
.column-switcher-btn:hover { 
  opacity: 0.8;
  background: rgba(255, 255, 255, 0.05);
  border-color: var(--color-primary);
}
.column-switcher-btn.active { 
  color: #595959; 
  font-weight: 700;
  opacity: 1;
  font-size: 15px;
  border-color: #585858;
}
.column-switcher-btn:active { transform: scale(0.97); }
.custom-scrollbar-track { position: absolute; left: 50px; right: 50px; top: 0; height: 100%; background-color: transparent; cursor: default; z-index: 15; pointer-events: none; }
.custom-scrollbar-track:hover { pointer-events: all; }
.custom-scrollbar-thumb { position: absolute; top: 2px; bottom: 2px; background-color: var(--scrollbar-thumb-bg); border-radius: 6px; cursor: grab; z-index: 16; pointer-events: all; opacity: 0; transition: opacity 0.3s ease; }
.custom-scrollbar-thumb.visible { opacity: 1; }
.custom-scrollbar-thumb:active { background-color: var(--scrollbar-thumb-bg-active); cursor: grabbing; }
.vertical-resizer { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); width: 40px; height: 25px; cursor: pointer; z-index: 40; display: flex; align-items: center; justify-content: center; }
.vertical-resizer::before { 
  content: ''; 
  display: block; 
  width: 12px;
  height: 12px;
  background-color: var(--vertical-resizer-dot-bg);
  transform: rotate(45deg);
  opacity: 0.6; 
  transition: opacity 0.2s, transform 0.2s; 
  filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3)); 
}
.vertical-resizer:hover::before { opacity: 1; }
.vertical-resizer.collapsed::before { transform: rotate(225deg) scale(1.1); }
.graph-area-wrapper { position: relative; flex-grow: 1; overflow: hidden; display: flex; flex-direction: column; min-height: 0; }
.graph-renderer-content { flex-grow: 1; }
.summaries-container { flex-shrink: 0; }
.divider-placeholder { flex-shrink: 0; background-color: var(--divider-wrapper-bg); border-bottom: 0px solid var(--divider-wrapper-border); }
</style>

<style>
/* Period Selector Overlay (unscoped, via Teleport) */
.period-selector-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.period-selector-wrapper {
  animation: slideIn 0.2s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

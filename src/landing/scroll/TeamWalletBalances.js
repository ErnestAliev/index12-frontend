const demoPrefs={getItem(){},setItem(){}};import { createVNode as _createVNode, createElementVNode as _createElementVNode, unref as _unref, normalizeClass as _normalizeClass, withModifiers as _withModifiers, withKeys as _withKeys, normalizeStyle as _normalizeStyle, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, Teleport as _Teleport, createBlock as _createBlock, toDisplayString as _toDisplayString, createTextVNode as _createTextVNode, renderList as _renderList, Fragment as _Fragment } from "vue"

const _hoisted_1 = ["aria-busy"]
const _hoisted_2 = {
  class: "wallet-controls",
  role: "group",
  "aria-label": "Видимость и прогноз кошельков"
}
const _hoisted_3 = ["aria-pressed", "title"]
const _hoisted_4 = ["aria-pressed", "title"]
const _hoisted_5 = ["aria-expanded", "aria-controls"]
const _hoisted_6 = ["aria-pressed"]
const _hoisted_7 = ["disabled"]
const _hoisted_8 = ["id", "onKeydown"]
const _hoisted_9 = { class: "wallet-period" }
const _hoisted_10 = { key: 0 }
const _hoisted_11 = { key: 1 }
const _hoisted_12 = ["value", "min"]
const _hoisted_13 = {
  key: 0,
  class: "wallet-error",
  role: "alert"
}
const _hoisted_14 = ["aria-pressed", "aria-label", "onClick"]
const _hoisted_15 = ["title"]
const _hoisted_16 = {
  key: 0,
  class: "wallet-empty",
  role: "status"
}
const _hoisted_17 = { class: "wallet-money" }
const _hoisted_18 = { class: "wallet-money" }

import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue';
import { teamApi, teamError, useTeamChatStore } from './state.js';
import UiIcon from './UiIcon.js';
import WalletWidgetIcon from './WalletWidgetIcon.js';
import WidgetBalanceFilterOptions from './WidgetBalanceFilterOptions.js';


const component = {
  __name: 'TeamWalletBalances',
  props: { selectedId: { type: String, default: '' } },
  emits: ['filter'],
  setup(__props, { expose: __expose, emit: __emit }) {

const props = __props;
const emit = __emit;
const chat = useTeamChatStore();
const wallets = ref([]), loading = ref(false), error = ref(''), filterOpen = ref(false);
const filterButton = ref(null), filterMenu = ref(null), filterId = useId(), filterPosition = ref({});
const asOf = ref(''), forecastTo = ref(''), endDate = ref('');
const options = reactive({ open: true, hidden: false, forecast: false, balance: 'all', sort: 'default' });
const scope = computed(() => `${chat.me?.workspaceId || ''}:${chat.me?.actorId || ''}`);
const grants = computed(() => JSON.stringify([scope.value, chat.me?.owner, chat.me?.accountIds, chat.me?.permissions?.access?.chat]));
const visible = computed(() => {
  const result = wallets.value.filter(row => (row.hidden ? options.hidden : options.open) &&
    (options.balance === 'all' || options.balance === 'positive' && Number(row.balance) > 0 || options.balance === 'negative' && Number(row.balance) < 0 || options.balance === 'nonZero' && Number(row.balance) !== 0));
  if (options.sort === 'asc') result.sort((a, b) => Number(a.balance) - Number(b.balance));
  else if (options.sort === 'desc') result.sort((a, b) => Number(b.balance) - Number(a.balance));
  return result;
});
const total = key => (visible.value.reduce((sum, row) => sum + Math.round(Number(row[key]) * 100), 0) / 100).toFixed(2);
const money = value => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
const day = value => value ? value.split('-').reverse().join('.') : '';
const filterActive = computed(() => options.balance !== 'all' || options.sort !== 'default');
let disposed = false, controller, generation = 0, clock;
function restore() {
  try {
    const saved = JSON.parse(demoPrefs.getItem('index12-operation-wallets:' + scope.value) || '{}');
    for (const key of ['open', 'hidden', 'forecast']) if (typeof saved[key] === 'boolean') options[key] = saved[key];
    if (['all', 'positive', 'negative', 'nonZero'].includes(saved.balance)) options.balance = saved.balance;
    if (['default', 'asc', 'desc'].includes(saved.sort)) options.sort = saved.sort;
  } catch { /* Optional preferences. */ }
}
watch(options, () => { try { demoPrefs.setItem('index12-operation-wallets:' + scope.value, JSON.stringify(options)); } catch { /* Optional preferences. */ } });
async function refresh() {
  const ticket = ++generation;
  controller?.abort(); const request = new AbortController(); controller = request;
  loading.value = true; error.value = '';
  try {
    const { data } = await teamApi.get('/finance/wallets', { params: endDate.value ? { to: endDate.value } : {}, signal: request.signal });
    if (disposed || ticket !== generation) return;
    wallets.value = data.wallets; asOf.value = data.asOf; forecastTo.value = data.forecastTo;
  } catch (e) {
    if (!disposed && ticket === generation && !request.signal.aborted) { wallets.value = []; error.value = teamError(e); }
  } finally { if (!disposed && ticket === generation) loading.value = false; }
}
function setEnd(value) { endDate.value = value; void refresh(); }
function closeFilter() { filterOpen.value = false; filterButton.value?.focus({ preventScroll: true }); }
function escapeFilters(event) { if (filterOpen.value) { closeFilter(); event.stopPropagation(); } }
function placeFilter() {
  if (!filterOpen.value || !filterButton.value || !filterMenu.value) return;
  const rect = filterButton.value.getBoundingClientRect(), viewport = window.visualViewport;
  const left = (viewport?.offsetLeft || 0) + 8, right = left + (viewport?.width || window.innerWidth) - 16;
  const top = (viewport?.offsetTop || 0) + 8, bottom = top + (viewport?.height || window.innerHeight) - 16;
  const width = Math.min(160, right - left), below = bottom - rect.bottom - 5, above = rect.top - top - 5;
  const placeBelow = below >= Math.min(filterMenu.value.scrollHeight, 340) || below >= above;
  const maxHeight = Math.max(0, placeBelow ? below : above);
  const height = Math.min(filterMenu.value.scrollHeight, maxHeight);
  filterPosition.value = { left: `${Math.max(left, Math.min(rect.right - width, right - width))}px`, top: `${Math.max(top, placeBelow ? rect.bottom + 5 : rect.top - height - 5)}px`, width: `${width}px`, maxHeight: `${maxHeight}px` };
}
async function toggleFilter(event) {
  filterOpen.value = !filterOpen.value;
  if (!filterOpen.value) return;
  await nextTick(); placeFilter();
  if (event.detail === 0) filterMenu.value?.querySelector('button')?.focus({ preventScroll: true });
}
function selectOption(key, value) { options[key] = value; closeFilter(); }
function outsideFilter(event) { if (filterOpen.value && !filterButton.value?.contains(event.target) && !filterMenu.value?.contains(event.target)) filterOpen.value = false; }
function returned() { if (!document.hidden) void refresh(); }
watch(grants, () => { controller?.abort(); ++generation; wallets.value = []; endDate.value = ''; void refresh(); });
onMounted(() => {
  restore(); void refresh();
  clock = setInterval(() => { if (!document.hidden) void refresh(); }, 60000);
  window.addEventListener('focus', returned);
  document.addEventListener('pointerdown', outsideFilter);
  window.addEventListener('resize', placeFilter);
  window.addEventListener('scroll', placeFilter, true);
  window.visualViewport?.addEventListener('resize', placeFilter);
  window.visualViewport?.addEventListener('scroll', placeFilter);
});
onBeforeUnmount(() => {
  disposed = true; ++generation; controller?.abort(); clearInterval(clock); window.removeEventListener('focus', returned);
  document.removeEventListener('pointerdown', outsideFilter); window.removeEventListener('resize', placeFilter); window.removeEventListener('scroll', placeFilter, true);
  window.visualViewport?.removeEventListener('resize', placeFilter); window.visualViewport?.removeEventListener('scroll', placeFilter);
});
__expose({ refresh });

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("section", {
    class: "team-wallets",
    "aria-label": "Остатки кошельков",
    "aria-busy": loading.value,
    onKeydown: _withKeys(escapeFilters, ["esc"])
  }, [
    _createElementVNode("div", _hoisted_2, [
      _createElementVNode("button", {
        type: "button",
        class: "wallet-icon visibility-btn",
        "aria-pressed": options.open,
        "aria-label": "Открытые кошельки",
        title: options.open ? 'Отключить открытые кошельки' : 'Включить открытые кошельки',
        onClick: _cache[0] || (_cache[0] = $event => (options.open = !options.open))
      }, [
        _createVNode(WalletWidgetIcon, {
          name: options.open ? 'eye' : 'eye-off'
        }, null, 8 /* PROPS */, ["name"])
      ], 8 /* PROPS */, _hoisted_3),
      _createElementVNode("button", {
        type: "button",
        class: "wallet-icon visibility-btn",
        "aria-pressed": options.hidden,
        "aria-label": "Скрытые кошельки",
        title: options.hidden ? 'Отключить скрытые кошельки' : 'Включить скрытые кошельки',
        onClick: _cache[1] || (_cache[1] = $event => (options.hidden = !options.hidden))
      }, [
        _createVNode(WalletWidgetIcon, {
          name: options.hidden ? 'eye' : 'eye-off'
        }, null, 8 /* PROPS */, ["name"])
      ], 8 /* PROPS */, _hoisted_4),
      _createElementVNode("button", {
        ref_key: "filterButton",
        ref: filterButton,
        type: "button",
        class: _normalizeClass(["wallet-icon", { active: filterActive.value }]),
        "aria-haspopup": "menu",
        "aria-expanded": filterOpen.value,
        "aria-controls": _unref(filterId),
        "aria-label": "Фильтр остатков",
        title: "Фильтр",
        onClick: toggleFilter
      }, [
        _createVNode(WalletWidgetIcon, { name: "filter" })
      ], 10 /* CLASS, PROPS */, _hoisted_5),
      _createElementVNode("button", {
        type: "button",
        class: "wallet-icon",
        "aria-pressed": options.forecast,
        "aria-label": "Показать прогноз с будущими платежами",
        title: "Прогноз",
        onClick: _cache[2] || (_cache[2] = $event => (options.forecast = !options.forecast))
      }, [
        _createVNode(WalletWidgetIcon, { name: "forecast" })
      ], 8 /* PROPS */, _hoisted_6),
      _createElementVNode("button", {
        type: "button",
        class: "wallet-icon wallet-refresh",
        disabled: loading.value,
        "aria-label": "Обновить остатки",
        title: "Обновить остатки",
        onClick: refresh
      }, [
        _createVNode(UiIcon, { name: "refresh" })
      ], 8 /* PROPS */, _hoisted_7)
    ]),
    (_openBlock(), _createBlock(_Teleport, { to: "body" }, [
      (filterOpen.value)
        ? (_openBlock(), _createElementBlock("div", {
            key: 0,
            id: _unref(filterId),
            ref_key: "filterMenu",
            ref: filterMenu,
            class: "filter-dropdown-fixed wallet-filter-menu",
            style: _normalizeStyle(filterPosition.value),
            role: "menu",
            "aria-label": "Фильтр и сортировка кошельков",
            onKeydown: _withKeys(_withModifiers(closeFilter, ["stop","prevent"]), ["esc"])
          }, [
            _createVNode(WidgetBalanceFilterOptions, {
              "sort-mode": options.sort,
              "filter-mode": options.balance,
              onSort: _cache[3] || (_cache[3] = $event => (selectOption('sort', $event))),
              onFilter: _cache[4] || (_cache[4] = $event => (selectOption('balance', $event)))
            }, null, 8 /* PROPS */, ["sort-mode", "filter-mode"])
          ], 44 /* STYLE, PROPS, NEED_HYDRATION */, _hoisted_8))
        : _createCommentVNode("v-if", true)
    ])),
    _createElementVNode("div", _hoisted_9, [
      (asOf.value)
        ? (_openBlock(), _createElementBlock("span", _hoisted_10, "Остатки на " + _toDisplayString(day(asOf.value)), 1 /* TEXT */))
        : _createCommentVNode("v-if", true),
      (options.forecast)
        ? (_openBlock(), _createElementBlock("label", _hoisted_11, [
            _cache[6] || (_cache[6] = _createTextVNode("Прогноз до", -1 /* CACHED */)),
            _createElementVNode("input", {
              type: "date",
              value: endDate.value || forecastTo.value,
              min: asOf.value,
              "aria-label": "Дата прогноза",
              onChange: _cache[5] || (_cache[5] = $event => (setEnd($event.target.value)))
            }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_12)
          ]))
        : _createCommentVNode("v-if", true)
    ]),
    (error.value)
      ? (_openBlock(), _createElementBlock("p", _hoisted_13, _toDisplayString(error.value), 1 /* TEXT */))
      : _createCommentVNode("v-if", true),
    _createElementVNode("div", {
      class: _normalizeClass(["wallet-list", { forecast: options.forecast }])
    }, [
      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(visible.value, (row) => {
        return (_openBlock(), _createElementBlock("button", {
          key: row.id,
          type: "button",
          class: _normalizeClass(["wallet-row", { selected: __props.selectedId === row.id }]),
          "aria-pressed": __props.selectedId === row.id,
          "aria-label": `Фильтровать операции: ${row.name}, остаток ${money(row.balance)} тенге`,
          onClick: $event => (emit('filter', row.id))
        }, [
          _createElementVNode("span", {
            class: "wallet-name",
            title: row.name
          }, [
            (row.hidden)
              ? (_openBlock(), _createBlock(UiIcon, {
                  key: 0,
                  name: "view-off"
                }))
              : _createCommentVNode("v-if", true),
            _createElementVNode("span", null, _toDisplayString(row.name), 1 /* TEXT */)
          ], 8 /* PROPS */, _hoisted_15),
          _createElementVNode("span", {
            class: _normalizeClass(["wallet-money", { negative: Number(row.balance) < 0 }])
          }, _toDisplayString(money(row.balance)) + " ₸", 3 /* TEXT, CLASS */),
          (options.forecast)
            ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                _createVNode(UiIcon, {
                  class: "wallet-arrow",
                  name: "chevron-right"
                }),
                _createElementVNode("span", {
                  class: _normalizeClass(["wallet-money", { positive: Number(row.futureBalance) > Number(row.balance), negative: Number(row.futureBalance) < Number(row.balance) || Number(row.futureBalance) < 0 }])
                }, _toDisplayString(money(row.futureBalance)) + " ₸", 3 /* TEXT, CLASS */)
              ], 64 /* STABLE_FRAGMENT */))
            : _createCommentVNode("v-if", true)
        ], 10 /* CLASS, PROPS */, _hoisted_14))
      }), 128 /* KEYED_FRAGMENT */)),
      (!visible.value.length && !error.value)
        ? (_openBlock(), _createElementBlock("p", _hoisted_16, _toDisplayString(loading.value ? 'Загрузка кошельков…' : !wallets.value.length ? 'Нет доступных кошельков' : 'Кошельки не найдены по фильтру'), 1 /* TEXT */))
        : _createCommentVNode("v-if", true)
    ], 2 /* CLASS */),
    (visible.value.length)
      ? (_openBlock(), _createElementBlock("div", {
          key: 1,
          class: _normalizeClass(["wallet-total", { forecast: options.forecast }])
        }, [
          _cache[7] || (_cache[7] = _createElementVNode("span", null, "Итого", -1 /* CACHED */)),
          _createElementVNode("span", _hoisted_17, _toDisplayString(money(total('balance'))) + " ₸", 1 /* TEXT */),
          (options.forecast)
            ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
                _createVNode(UiIcon, {
                  class: "wallet-arrow",
                  name: "chevron-right"
                }),
                _createElementVNode("span", _hoisted_18, _toDisplayString(money(total('futureBalance'))) + " ₸", 1 /* TEXT */)
              ], 64 /* STABLE_FRAGMENT */))
            : _createCommentVNode("v-if", true)
        ], 2 /* CLASS */))
      : _createCommentVNode("v-if", true)
  ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_1))
}
}

}
component.__scopeId="data-v-ixteamwalletbalances";export default component;
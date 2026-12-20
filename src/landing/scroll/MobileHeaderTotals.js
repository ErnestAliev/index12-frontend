import { createCommentVNode as _createCommentVNode, createElementVNode as _createElementVNode, createTextVNode as _createTextVNode, unref as _unref, toDisplayString as _toDisplayString, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock } from "vue"

const _hoisted_1 = { class: "mobile-totals-wrapper" }
const _hoisted_2 = { class: "total-card left-card" }
const _hoisted_3 = { class: "card-value" }
const _hoisted_4 = { class: "card-sub" }
const _hoisted_5 = { class: "subtitle-keyword" }
const _hoisted_6 = { class: "subtitle-count" }
const _hoisted_7 = { class: "green-text" }
const _hoisted_8 = { class: "total-card right-card" }
const _hoisted_9 = { class: "card-value right-align" }
const _hoisted_10 = { class: "card-sub right-align" }
const _hoisted_11 = { class: "subtitle-keyword" }
const _hoisted_12 = { class: "subtitle-count" }
const _hoisted_13 = { class: "green-text" }

import { computed } from 'vue';
import { useMainStore } from './state.js';
import { formatNumber } from '@/utils/formatters.js';


const component = {
  __name: 'MobileHeaderTotals',
  setup(__props) {

const mainStore = useMainStore();

const _toYmd = (d) => {
  const dd = new Date(d);
  if (Number.isNaN(dd.getTime())) return '';
  const pad2 = (n) => String(n).padStart(2, '0');
  return `${dd.getFullYear()}-${pad2(dd.getMonth() + 1)}-${pad2(dd.getDate())}`;
};

// Получаем данные из стора
const currentTotal = computed(() => mainStore.currentTotalBalance);
const futureTotal = computed(() => mainStore.futureTotalBalance);
const currentAccountsCount = computed(() => mainStore.currentAccountBalances.length);
const futureAccountsCount = computed(() => mainStore.futureAccountBalances.length);

// 🟢 COMPACT FORMAT: dd.mm.yy
const todayStr = computed(() => {
  const d = new Date(2026,5,14);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear()).slice(-2);
  return `${day}.${month}.${year}`;
});

// 🟢 COMPACT FORMAT: dd.mm.yy
const futureDateStr = computed(() => {
  const d = mainStore.projection?.rangeEndDate ? new Date(mainStore.projection.rangeEndDate) : new Date(2026,5,14);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear()).slice(-2);
  return `${day}.${month}.${year}`;
});

// Parse subtitle parts for highlighting (current)
const parsedCurrentSubtitle = computed(() => {
  const text = `Сейчас на ${currentAccountsCount.value} счёте`;
  const match = text.match(/^(\S+)(\s+.+?)(\d+)(.+)$/);
  if (match) {
    return {
      keyword: match[1],     // "Сейчас"
      middle: match[2],      // " на "
      count: match[3],       // count number
      after: match[4]        // " счёте"
    };
  }
  return { keyword: null, middle: '', count: null, after: text };
});

// Parse subtitle parts for highlighting (future)
const parsedFutureSubtitle = computed(() => {
  const text = `Будет на ${futureAccountsCount.value} счёте`;
  const match = text.match(/^(\S+)(\s+.+?)(\d+)(.+)$/);
  if (match) {
    return {
      keyword: match[1],     // "Будет"
      middle: match[2],      // " на "
      count: match[3],       // count number
      after: match[4]        // " счёте"
    };
  }
  return { keyword: null, middle: '', count: null, after: text };
});

// =========================
// =========================


return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createCommentVNode(" Левая карточка: Текущее "),
    _createElementVNode("div", _hoisted_2, [
      _cache[2] || (_cache[2] = _createElementVNode("div", { class: "card-label" }, [
        _createTextVNode("Всего на счёте"),
        _createElementVNode("br"),
        _createTextVNode("на текущий момент")
      ], -1 /* CACHED */)),
      _createElementVNode("div", _hoisted_3, [
        _cache[0] || (_cache[0] = _createElementVNode("span", { class: "currency" }, "₸", -1 /* CACHED */)),
        _createTextVNode(" " + _toDisplayString(_unref(formatNumber)(currentTotal.value)), 1 /* TEXT */)
      ]),
      _createElementVNode("div", _hoisted_4, [
        (parsedCurrentSubtitle.value.keyword)
          ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
              _createElementVNode("span", _hoisted_5, _toDisplayString(parsedCurrentSubtitle.value.keyword), 1 /* TEXT */),
              _createTextVNode(_toDisplayString(parsedCurrentSubtitle.value.middle), 1 /* TEXT */),
              _createElementVNode("span", _hoisted_6, _toDisplayString(parsedCurrentSubtitle.value.count), 1 /* TEXT */),
              _createTextVNode(_toDisplayString(parsedCurrentSubtitle.value.after), 1 /* TEXT */)
            ], 64 /* STABLE_FRAGMENT */))
          : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
              _createTextVNode(" Сейчас на " + _toDisplayString(currentAccountsCount.value) + " счёте ", 1 /* TEXT */)
            ], 64 /* STABLE_FRAGMENT */)),
        _cache[1] || (_cache[1] = _createTextVNode(" • ", -1 /* CACHED */)),
        _createElementVNode("span", _hoisted_7, "до " + _toDisplayString(todayStr.value), 1 /* TEXT */)
      ])
    ]),
    _createCommentVNode(" Разделитель "),
    _cache[6] || (_cache[6] = _createElementVNode("div", { class: "divider" }, null, -1 /* CACHED */)),
    _createCommentVNode(" Правая карточка: Будущее "),
    _createElementVNode("div", _hoisted_8, [
      _cache[5] || (_cache[5] = _createElementVNode("div", { class: "card-label right-align" }, [
        _createTextVNode("Всего на счёте"),
        _createElementVNode("br"),
        _createTextVNode("с учетом будущих")
      ], -1 /* CACHED */)),
      _createElementVNode("div", _hoisted_9, [
        _createTextVNode(_toDisplayString(_unref(formatNumber)(futureTotal.value)) + " ", 1 /* TEXT */),
        _cache[3] || (_cache[3] = _createElementVNode("span", { class: "currency" }, "₸", -1 /* CACHED */))
      ]),
      _createElementVNode("div", _hoisted_10, [
        (parsedFutureSubtitle.value.keyword)
          ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
              _createElementVNode("span", _hoisted_11, _toDisplayString(parsedFutureSubtitle.value.keyword), 1 /* TEXT */),
              _createTextVNode(_toDisplayString(parsedFutureSubtitle.value.middle), 1 /* TEXT */),
              _createElementVNode("span", _hoisted_12, _toDisplayString(parsedFutureSubtitle.value.count), 1 /* TEXT */),
              _createTextVNode(_toDisplayString(parsedFutureSubtitle.value.after), 1 /* TEXT */)
            ], 64 /* STABLE_FRAGMENT */))
          : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
              _createTextVNode(" Будет на " + _toDisplayString(futureAccountsCount.value) + " счёте ", 1 /* TEXT */)
            ], 64 /* STABLE_FRAGMENT */)),
        _cache[4] || (_cache[4] = _createTextVNode(" • ", -1 /* CACHED */)),
        _createElementVNode("span", _hoisted_13, "до " + _toDisplayString(futureDateStr.value), 1 /* TEXT */)
      ])
    ])
  ]))
}
}

}
component.__scopeId="data-v-ixmobileheadertotals";export default component;
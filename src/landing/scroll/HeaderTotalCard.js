import { toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createTextVNode as _createTextVNode, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, normalizeClass as _normalizeClass, normalizeStyle as _normalizeStyle } from "vue"

const _hoisted_1 = { class: "card-title-container card-drag-handle" }
const _hoisted_2 = { class: "card-title" }
const _hoisted_3 = { class: "card-sub-balance" }
const _hoisted_4 = { class: "subtitle-keyword" }
const _hoisted_5 = { class: "subtitle-count" }
const _hoisted_6 = { class: "subtitle-date" }

import { computed } from 'vue';
import { formatNumber } from '@/utils/formatters.js';


const component = {
  __name: 'HeaderTotalCard',
  props: {
  title: { type: String, required: true },
  totalBalance: { type: Number, required: true },
  subtitlePrefix: { type: String, required: true },
  subtitleDate: { type: String, required: true },
  widgetKey: { type: String, required: true },
  widgetIndex: { type: Number, required: true },
  hideMenu: { type: Boolean, default: false }
},
  setup(__props) {

const props = __props;

const isFuture = computed(() => props.widgetKey === 'futureTotal');
const formattedValue = computed(() => formatNumber(Math.abs(props.totalBalance)));
const sign = computed(() => props.totalBalance < 0 ? '-' : '');

// Parse subtitle to extract and highlight account count
const parsedSubtitle = computed(() => {
  const text = props.subtitlePrefix;
  // Match pattern like "Сейчас на 6 счетах" or "Будет на 9 счетах"
  const match = text.match(/^(\S+)(\s+.+?)(\d+)(.+)$/);
  if (match) {
    return {
      keyword: match[1],     // "Сейчас" or "Будет"
      middle: match[2],      // " на "
      count: match[3],       // "6" or "9"
      after: match[4]        // " счетах"
    };
  }
  return { keyword: null, middle: '', count: null, after: text };
});

// =========================
// =========================


return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["dashboard-card", { 'is-mirrored': isFuture.value }])
  }, [
    _createElementVNode("div", _hoisted_1, [
      _createElementVNode("div", _hoisted_2, _toDisplayString(__props.title), 1 /* TEXT */)
    ]),
    _createElementVNode("div", {
      class: _normalizeClass(["card-total-balance", { 'expense': props.totalBalance < 0 }]),
      style: _normalizeStyle({ '--balance-length': formattedValue.value.length + sign.value.length + 2 })
    }, [
      (!isFuture.value)
        ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
            _cache[0] || (_cache[0] = _createElementVNode("span", { class: "currency-symbol" }, "₸", -1 /* CACHED */)),
            _createTextVNode(" " + _toDisplayString(sign.value) + _toDisplayString(formattedValue.value), 1 /* TEXT */)
          ], 64 /* STABLE_FRAGMENT */))
        : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
            _createTextVNode(_toDisplayString(sign.value) + _toDisplayString(formattedValue.value) + " ", 1 /* TEXT */),
            _cache[1] || (_cache[1] = _createElementVNode("span", { class: "currency-symbol" }, "₸", -1 /* CACHED */))
          ], 64 /* STABLE_FRAGMENT */))
    ], 6 /* CLASS, STYLE */),
    _createElementVNode("div", _hoisted_3, [
      (parsedSubtitle.value.keyword)
        ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
            _createElementVNode("span", _hoisted_4, _toDisplayString(parsedSubtitle.value.keyword), 1 /* TEXT */),
            _createTextVNode(_toDisplayString(parsedSubtitle.value.middle), 1 /* TEXT */),
            _createElementVNode("span", _hoisted_5, _toDisplayString(parsedSubtitle.value.count), 1 /* TEXT */),
            _createTextVNode(_toDisplayString(parsedSubtitle.value.after), 1 /* TEXT */)
          ], 64 /* STABLE_FRAGMENT */))
        : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
            _createTextVNode(_toDisplayString(props.subtitlePrefix), 1 /* TEXT */)
          ], 64 /* STABLE_FRAGMENT */)),
      _cache[2] || (_cache[2] = _createTextVNode(" • ", -1 /* CACHED */)),
      _createElementVNode("span", _hoisted_6, _toDisplayString(props.subtitleDate), 1 /* TEXT */)
    ])
  ], 2 /* CLASS */))
}
}

}
component.__scopeId="data-v-ixheadertotalcard";export default component;
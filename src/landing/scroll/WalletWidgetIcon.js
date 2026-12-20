import { createElementVNode as _createElementVNode, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode } from "vue"

const _hoisted_1 = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2.5",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
  focusable: "false"
}
const _hoisted_2 = {
  key: 2,
  points: "22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"
}


const component = {
  __name: 'WalletWidgetIcon',
  props: { name: { type: String, required: true } },
  setup(__props) {



return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("svg", _hoisted_1, [
    (__props.name === 'eye')
      ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
          _cache[0] || (_cache[0] = _createElementVNode("path", { d: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" }, null, -1 /* CACHED */)),
          _cache[1] || (_cache[1] = _createElementVNode("circle", {
            cx: "12",
            cy: "12",
            r: "3"
          }, null, -1 /* CACHED */))
        ], 64 /* STABLE_FRAGMENT */))
      : (__props.name === 'eye-off')
        ? (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
            _cache[2] || (_cache[2] = _createElementVNode("path", { d: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" }, null, -1 /* CACHED */)),
            _cache[3] || (_cache[3] = _createElementVNode("path", { d: "M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" }, null, -1 /* CACHED */)),
            _cache[4] || (_cache[4] = _createElementVNode("line", {
              x1: "1",
              y1: "1",
              x2: "23",
              y2: "23"
            }, null, -1 /* CACHED */))
          ], 64 /* STABLE_FRAGMENT */))
        : (__props.name === 'filter')
          ? (_openBlock(), _createElementBlock("polygon", _hoisted_2))
          : (__props.name === 'forecast')
            ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
                _cache[5] || (_cache[5] = _createElementVNode("line", {
                  x1: "7",
                  y1: "17",
                  x2: "17",
                  y2: "7"
                }, null, -1 /* CACHED */)),
                _cache[6] || (_cache[6] = _createElementVNode("polyline", { points: "7 7 17 7 17 17" }, null, -1 /* CACHED */))
              ], 64 /* STABLE_FRAGMENT */))
            : _createCommentVNode("v-if", true)
  ]))
}
}

}
component.__scopeId="data-v-ixwalletwidgeticon";export default component;
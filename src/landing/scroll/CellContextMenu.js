import { createElementVNode as _createElementVNode, createCommentVNode as _createCommentVNode, unref as _unref, openBlock as _openBlock, createElementBlock as _createElementBlock } from "vue"

const _hoisted_1 = { class: "context-menu" }

import { usePermissions } from './state.js';


const component = {
  __name: 'CellContextMenu',
  emits: ['select'],
  setup(__props, { emit: __emit }) {

const permissions = usePermissions();
const emit = __emit;

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("button", {
      class: "btn-income",
      onClick: _cache[0] || (_cache[0] = $event => (emit('select', 'income')))
    }, " + Доход "),
    _createElementVNode("button", {
      class: "btn-expense",
      onClick: _cache[1] || (_cache[1] = $event => (emit('select', 'expense')))
    }, " - Расход "),
    _createCommentVNode(" Show Transfer for everyone EXCEPT manager (safe default) "),
    (!_unref(permissions).isManager.value)
      ? (_openBlock(), _createElementBlock("button", {
          key: 0,
          class: "btn-transfer",
          onClick: _cache[2] || (_cache[2] = $event => (emit('select', 'transfer')))
        }, " Перевод "))
      : _createCommentVNode("v-if", true)
  ]))
}
}

}
component.__scopeId="data-v-ixcellcontextmenu";export default component;
import { renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, unref as _unref, createVNode as _createVNode, withModifiers as _withModifiers, createElementVNode as _createElementVNode } from "vue"

const _hoisted_1 = ["data-media-file-id", "draggable", "onDragstart", "disabled", "onClick"]
const _hoisted_2 = ["disabled", "aria-label", "onClick"]

import UiIcon from './UiIcon.js';import TeamSearchText from './TeamSearchText.js';
const component = {
  __name: 'Attachment',
  props: ['m'],
  emits: ['back'],
  setup(__props, { emit: __emit }) {
const props=__props;const emit=__emit;const transfer={scope:{value:false}},chat={openFiles:()=>emit('back')},search={open:false},download=()=>{}
return (_ctx, _cache) => {
  return (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(__props.m.attachments, (file) => {
    return (_openBlock(), _createElementBlock("div", {
      key: file.fileId,
      class: "team-attachment-row"
    }, [
      _createElementVNode("button", {
        "data-media-file-id": file.fileId,
        draggable: !!transfer.scope.value && !__props.m._delivery,
        onDragstart: _withModifiers($event => {_ctx.pointerCancelled(); transfer.file($event, () => _ctx.readFile(file))}, ["stop"]),
        class: "team-file",
        disabled: !!__props.m._delivery,
        onClick: $event => (download(file))
      }, [
        _createVNode(_unref(UiIcon), { name: "attach" }),
        _createVNode(_unref(TeamSearchText), {
          text: file.name,
          query: search.open ? search.query.trim() : ''
        }, null, 8 /* PROPS */, ["text", "query"])
      ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_1),
      _createElementVNode("button", {
        type: "button",
        class: "team-attachment-library",
        disabled: !!__props.m._delivery,
        "aria-label": 'В коллекции: '+file.name,
        title: "Показать в коллекции файлов",
        onPointerdown: _cache[0] || (_cache[0] = _withModifiers(() => {}, ["stop"])),
        onClick: _withModifiers($event => (chat.openFiles(file.fileId)), ["stop"])
      }, [
        _createVNode(_unref(UiIcon), { name: "folder" })
      ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_2)
    ]))
  }), 128 /* KEYED_FRAGMENT */))
}
}

}
component.__scopeId="data-v-ixattachment";export default component;
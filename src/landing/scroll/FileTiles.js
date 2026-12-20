import { renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, unref as _unref, createVNode as _createVNode, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createCommentVNode as _createCommentVNode, withModifiers as _withModifiers, normalizeClass as _normalizeClass } from "vue"

const _hoisted_1 = { class: "file-items file-grid" }
const _hoisted_2 = ["draggable", "onDragstart", "data-file-id", "onContextmenu", "onPointerdown"]
const _hoisted_3 = ["aria-label", "onClick"]
const _hoisted_4 = { class: "file-info" }
const _hoisted_5 = ["title"]
const _hoisted_6 = {
  key: 0,
  class: "file-description"
}
const _hoisted_7 = { class: "file-projects" }
const _hoisted_8 = ["datetime"]
const _hoisted_9 = {
  key: 1,
  class: "file-badges"
}
const _hoisted_10 = { class: "file-row-actions" }
const _hoisted_11 = ["aria-label", "onClick"]
const _hoisted_12 = ["aria-label", "onClick"]

import UiIcon from './UiIcon.js';import TeamFileThumbnail from './TeamFileThumbnail.js'
 
const component = {
  __name: 'FileTiles',
  props: ['group','selectedId'],
  emits: ['jump'],
  setup(__props, { emit: __emit }) {
const props=__props;const emit=__emit
 const transfer={scope:{value:false}},fileSize=()=> '54 КБ',fileDate=()=> '16 июня 2026 г. в 10:25',sourceOpen=()=>emit('jump')
 const holdStart=()=>{},holdMove=holdStart,holdEnd=holdStart,menu=holdStart,activate=holdStart,startFileDrag=holdStart
return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(__props.group.files, (file) => {
      return (_openBlock(), _createElementBlock("article", {
        key: file.fileId,
        draggable: !!transfer.scope.value,
        onDragstart: _withModifiers($event => (_unref(startFileDrag)($event, file)), ["stop"]),
        "data-file-id": file.fileId,
        class: _normalizeClass({ 'file-selected': file.fileId === __props.selectedId }),
        onContextmenu: _withModifiers($event => (
                  _unref(menu)(file, $event.clientX, $event.clientY)
                ), ["prevent"]),
        onPointerdown: $event => (holdStart($event, file)),
        onPointermove: _cache[0] || (_cache[0] = (...args) => (_unref(holdMove) && _unref(holdMove)(...args))),
        onPointerup: _cache[1] || (_cache[1] = (...args) => (_unref(holdEnd) && _unref(holdEnd)(...args))),
        onPointercancel: _cache[2] || (_cache[2] = (...args) => (_unref(holdEnd) && _unref(holdEnd)(...args)))
      }, [
        _createElementVNode("button", {
          type: "button",
          class: "file-open",
          "aria-label": 'Открыть файл ' + file.name,
          onClick: $event => (_unref(activate)(file, $event))
        }, [
          _createVNode(_unref(TeamFileThumbnail), { file: file }, null, 8 /* PROPS */, ["file"]),
          _createElementVNode("span", _hoisted_4, [
            _createElementVNode("strong", {
              title: file.name
            }, _toDisplayString(file.name), 9 /* TEXT, PROPS */, _hoisted_5),
            (file.description)
              ? (_openBlock(), _createElementBlock("span", _hoisted_6, _toDisplayString(file.description), 1 /* TEXT */))
              : _createCommentVNode("v-if", true),
            _createElementVNode("small", null, _toDisplayString(fileSize(file.size)) + " / " + _toDisplayString(file.uploadedBy.name), 1 /* TEXT */),
            _createElementVNode("small", _hoisted_7, _toDisplayString(file.projects.map((project) => project.name).join(", ") ||
                      "Без проекта"), 1 /* TEXT */),
            _createElementVNode("time", {
              datetime: file.createdAt
            }, _toDisplayString(fileDate(file.createdAt)), 9 /* TEXT, PROPS */, _hoisted_8),
            (file.tags.length)
              ? (_openBlock(), _createElementBlock("span", _hoisted_9, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(file.tags, (tag) => {
                    return (_openBlock(), _createElementBlock("span", { key: tag }, _toDisplayString(_ctx.facets.tags.find((item) => item.id === tag)?.name), 1 /* TEXT */))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true)
          ])
        ], 8 /* PROPS */, _hoisted_3),
        _createElementVNode("div", _hoisted_10, [
          (file.sources.some(source => source.kind !== 'library'))
            ? (_openBlock(), _createElementBlock("button", {
                key: 0,
                type: "button",
                class: "file-source-button",
                "aria-label": 'В чат: ' + file.name,
                title: "Перейти к сообщению",
                onClick: _withModifiers($event => (sourceOpen(file.sources.find(source => source.kind !== 'library'))), ["stop"])
              }, [
                _createVNode(_unref(UiIcon), { name: "chat" })
              ], 8 /* PROPS */, _hoisted_11))
            : _createCommentVNode("v-if", true),
          _createElementVNode("button", {
            type: "button",
            "aria-label": 'Меню файла ' + file.name,
            onClick: _withModifiers($event => (
                      _unref(menu)(file, $event.clientX || 20, $event.clientY || 80)
                    ), ["stop"])
          }, [
            _createVNode(_unref(UiIcon), { name: "more" })
          ], 8 /* PROPS */, _hoisted_12)
        ])
      ], 42 /* CLASS, PROPS, NEED_HYDRATION */, _hoisted_2))
    }), 128 /* KEYED_FRAGMENT */))
  ]))
}
}

}
component.__scopeId="data-v-ixfiletiles";export default component;
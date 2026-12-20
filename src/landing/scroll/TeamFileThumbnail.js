import { unref as _unref, isRef as _isRef, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, createVNode as _createVNode, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, Fragment as _Fragment } from "vue"

const _hoisted_1 = ["data-type", "title"]
const _hoisted_2 = ["src", "alt"]
const _hoisted_3 = {
  key: 2,
  class: "file-video-badge"
}

import UiIcon from './UiIcon.js';
const component = {
  __name: 'TeamFileThumbnail',
  props: ['file'],
  setup(__props) {
let failed=false,url='',fileIcon=()=>'file';
return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    ref: "root",
    class: "file-thumbnail",
    "data-type": __props.file.type,
    title: _unref(failed) ? 'Предпросмотр недоступен в этом браузере' : undefined
  }, [
    (_unref(url) && !_unref(failed))
      ? (_openBlock(), _createElementBlock("img", {
          key: 0,
          src: _unref(url),
          alt: __props.file.name,
          loading: "lazy",
          onError: _cache[0] || (_cache[0] = $event => (_isRef(failed) ? failed.value = true : failed = true))
        }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_2))
      : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
          _createVNode(_unref(UiIcon), {
            name: _unref(fileIcon)(__props.file.type)
          }, null, 8 /* PROPS */, ["name"]),
          _createElementVNode("span", null, _toDisplayString(__props.file.name.split(".").at(-1)?.toUpperCase().slice(0, 8)), 1 /* TEXT */)
        ], 64 /* STABLE_FRAGMENT */)),
    (__props.file.type === 'video' && _unref(url) && !_unref(failed))
      ? (_openBlock(), _createElementBlock("span", _hoisted_3, [
          _createVNode(_unref(UiIcon), { name: "play" })
        ]))
      : _createCommentVNode("v-if", true)
  ], 8 /* PROPS */, _hoisted_1))
}
}

}
component.__scopeId="data-v-ixteamfilethumbnail";export default component;
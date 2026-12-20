import { renderList as _renderList, Fragment as _Fragment, openBlock as _openBlock, createElementBlock as _createElementBlock, toDisplayString as _toDisplayString, createCommentVNode as _createCommentVNode, createTextVNode as _createTextVNode } from "vue"

const _hoisted_1 = {
  key: 0,
  class: "team-search-match"
}

import { computed } from "vue";
import { searchTextParts } from "@/utils/teamSearchText";

const component = {
  __name: 'TeamSearchText',
  props: { text: String, query: String },
  setup(__props) {

const props = __props;
const parts = computed(() => searchTextParts(props.text, props.query));

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("span", null, [
    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(parts.value, (part, index) => {
      return (_openBlock(), _createElementBlock(_Fragment, { key: index }, [
        (part.match)
          ? (_openBlock(), _createElementBlock("mark", _hoisted_1, _toDisplayString(part.text), 1 /* TEXT */))
          : (_openBlock(), _createElementBlock(_Fragment, { key: 1 }, [
              _createTextVNode(_toDisplayString(part.text), 1 /* TEXT */)
            ], 64 /* STABLE_FRAGMENT */))
      ], 64 /* STABLE_FRAGMENT */))
    }), 128 /* KEYED_FRAGMENT */))
  ]))
}
}

}
component.__scopeId="data-v-ixteamsearchtext";export default component;
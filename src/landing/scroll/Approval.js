import { unref as _unref, createVNode as _createVNode, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, normalizeClass as _normalizeClass, openBlock as _openBlock, createElementBlock as _createElementBlock, createCommentVNode as _createCommentVNode, Fragment as _Fragment, renderList as _renderList, withModifiers as _withModifiers } from "vue"

const _hoisted_1 = ["data-state"]
const _hoisted_2 = ["role"]
const _hoisted_3 = {
  key: 0,
  class: "approval-reviewer-name"
}
const _hoisted_4 = {
  key: 1,
  class: "approval-waiting",
  role: "status"
}
const _hoisted_5 = {
  key: 1,
  "aria-label": "Решения согласователей"
}
const _hoisted_6 = ["data-state"]
const _hoisted_7 = {
  key: 2,
  class: "approval-actions"
}
const _hoisted_8 = ["disabled"]
const _hoisted_9 = ["disabled"]
const _hoisted_10 = {
  key: 3,
  role: "alert",
  class: "approval-error"
}

import {computed,ref} from 'vue';
import {useTeamChatStore,teamApi,teamError} from './state.js';
import UiIcon from './UiIcon.js';

const approval = {
  __name: 'TeamApprovalMessage',
  props: {message:{type:Object,required:true}},
  emits: ["decision"],
  setup(__props, { emit: __emit }) {

const props=__props;
const chat=useTeamChatStore(),busy=ref(false),error=ref('');
const request=computed(()=>props.message.approvalRequest);
const own=computed(()=>request.value.recipients.find(p=>p.actorId===chat.me?.actorId));
const single=computed(()=>request.value.recipients.length===1 ? request.value.recipients[0] : null);
const resolved=computed(()=>single.value && single.value.state!=='pending');
const title=computed(()=>resolved.value ? label(single.value.state) : 'Согласование');
const showSingleName=computed(()=>single.value && single.value.actorId!==props.message.authorId);
const label=state=>({pending:'Ожидает решения',approved:'Согласовано',rejected:'Отклонено'}[state]||'Ожидает решения');
const emit=__emit;function decide(action){emit("decision",action)}

return (_ctx, _cache) => {
  return (_openBlock(), _createElementBlock("div", {
    class: "task-approval",
    "data-state": request.value.state,
    role: "group",
    "aria-label": "Согласование",
    onKeydown: _cache[4] || (_cache[4] = _withModifiers(() => {}, ["stop"]))
  }, [
    _createElementVNode("div", {
      class: _normalizeClass(["approval-heading", { resolved: resolved.value }]),
      role: resolved.value ? 'status' : undefined
    }, [
      _createVNode(_unref(UiIcon), {
        name: resolved.value ? (single.value.state==='approved' ? 'check' : 'close') : 'clock'
      }, null, 8 /* PROPS */, ["name"]),
      _createElementVNode("strong", null, _toDisplayString(title.value), 1 /* TEXT */)
    ], 10 /* CLASS, PROPS */, _hoisted_2),
    (single.value)
      ? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
          (showSingleName.value)
            ? (_openBlock(), _createElementBlock("p", _hoisted_3, _toDisplayString(single.value.name), 1 /* TEXT */))
            : _createCommentVNode("v-if", true),
          (!resolved.value)
            ? (_openBlock(), _createElementBlock("p", _hoisted_4, "Ожидает решения"))
            : _createCommentVNode("v-if", true)
        ], 64 /* STABLE_FRAGMENT */))
      : (_openBlock(), _createElementBlock("ul", _hoisted_5, [
          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(request.value.recipients, (person) => {
            return (_openBlock(), _createElementBlock("li", {
              key: person.actorId,
              "data-state": person.state
            }, [
              _createElementVNode("span", null, _toDisplayString(person.name), 1 /* TEXT */),
              _createElementVNode("span", null, _toDisplayString(label(person.state)), 1 /* TEXT */)
            ], 8 /* PROPS */, _hoisted_6))
          }), 128 /* KEYED_FRAGMENT */))
        ])),
    (own.value?.state === 'pending')
      ? (_openBlock(), _createElementBlock("div", _hoisted_7, [
          _createElementVNode("button", {
            type: "button",
            disabled: busy.value,
            onPointerdown: _cache[0] || (_cache[0] = _withModifiers(() => {}, ["stop"])),
            onClick: _cache[1] || (_cache[1] = _withModifiers($event => (decide('approve')), ["stop"]))
          }, [
            _createVNode(_unref(UiIcon), { name: "check" }),
            _cache[5] || (_cache[5] = _createElementVNode("span", null, "Согласовать", -1 /* CACHED */))
          ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_8),
          _createElementVNode("button", {
            type: "button",
            disabled: busy.value,
            onPointerdown: _cache[2] || (_cache[2] = _withModifiers(() => {}, ["stop"])),
            onClick: _cache[3] || (_cache[3] = _withModifiers($event => (decide('reject')), ["stop"]))
          }, [
            _createVNode(_unref(UiIcon), { name: "close" }),
            _cache[6] || (_cache[6] = _createElementVNode("span", null, "Отклонить", -1 /* CACHED */))
          ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_9)
        ]))
      : _createCommentVNode("v-if", true),
    (error.value)
      ? (_openBlock(), _createElementBlock("p", _hoisted_10, _toDisplayString(error.value), 1 /* TEXT */))
      : _createCommentVNode("v-if", true)
  ], 40 /* PROPS, NEED_HYDRATION */, _hoisted_1))
}
}

}
approval.__scopeId="data-v-ixapproval";export default approval
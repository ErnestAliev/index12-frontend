import { unref as _unref, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, renderSlot as _renderSlot, createVNode as _createVNode, isRef as _isRef, vModelText as _vModelText, withDirectives as _withDirectives, normalizeClass as _normalizeClass, createCommentVNode as _createCommentVNode, withCtx as _withCtx, createSlots as _createSlots, openBlock as _openBlock, createElementBlock as _createElementBlock, withKeys as _withKeys, renderList as _renderList, Fragment as _Fragment, withModifiers as _withModifiers, resolveComponent as _resolveComponent, createBlock as _createBlock, createStaticVNode as _createStaticVNode } from "vue"

const _hoisted_1 = { class: "popup-content financial-operation-popup theme-income" }
const _hoisted_2 = { class: "operation-heading" }
const _hoisted_3 = { class: "input-inner-content" }
const _hoisted_4 = ["disabled"]
const _hoisted_5 = { class: "dual-action-row" }
const _hoisted_6 = {
  key: 1,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_7 = ["placeholder"]
const _hoisted_8 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_9 = ["onMousedown"]
const _hoisted_10 = {
  key: 2,
  class: "input-spacing"
}
const _hoisted_11 = { class: "dual-action-row" }
const _hoisted_12 = ["onClick"]
const _hoisted_13 = ["onClick"]
const _hoisted_14 = {
  key: 3,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_15 = ["placeholder"]
const _hoisted_16 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_17 = ["onMousedown"]
const _hoisted_18 = {
  key: 4,
  class: "input-spacing"
}
const _hoisted_19 = {
  key: 6,
  class: "inline-create-form input-spacing"
}
const _hoisted_20 = {
  key: 7,
  class: "input-spacing"
}
const _hoisted_21 = {
  key: 8,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_22 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_23 = ["onMousedown"]
const _hoisted_24 = ["disabled"]
const _hoisted_25 = { class: "input-inner-content" }
const _hoisted_26 = { class: "date-display-row" }
const _hoisted_27 = { class: "date-value-text" }
const _hoisted_28 = ["min", "max", "disabled"]
const _hoisted_29 = { class: "popup-actions-row" }
const _hoisted_30 = ["disabled"]
const _hoisted_31 = {
  key: 1,
  class: "read-only-info"
}
const _hoisted_32 = {
  key: 2,
  class: "read-only-info"
}
const _hoisted_33 = {
  key: 3,
  class: "icon-actions"
}
const _hoisted_34 = ["disabled"]
const _hoisted_35 = ["disabled"]

import UiIcon from './UiIcon.js'
import BaseSelect from './BaseSelect.js'
import {computed} from 'vue'

const component = {
  __name: 'IncomePopup',
  props: ['demo','progress'],
  setup(__props) {
let props=__props
let isTransfer=props.demo==='transfer',inc=props.demo==='income',title=inc?'Новый Доход':isTransfer?'Новый перевод':'Новый Расход'
let mainStore={},permissions={isAdmin:{value:true}},canEdit=true,canDelete=false,editableDate='2026-06-16',toDisplayDate=()=> '16.06.2026',mainButtonClass='btn-income',isFutureDate=false
let mainButtonText='Добавить доход',buttonText=isTransfer?'Сохранить перевод':'Добавить расход'
let option=label=>[{label,value:'v'}]
let accountOptions=option('Расчётный счёт'),fromAccountOptions=accountOptions,toAccountOptions=option('Касса'),contractorOptions=option(inc?'ТОО «Арендатор»':'ТОО «Мастер»'),projectOptions=option('Склад'),categoryOptions=option(inc?'Аренда':isTransfer?'Перевод':'Ремонт')
let amount=computed(()=>props.progress?(inc?'3 200 000':isTransfer?'150 000':'2 400 000')+' ₸':'')
let selectedAccountId=computed(()=>props.progress>=2?'v':''),fromAccountId=selectedAccountId
let selectedContractorValue=computed(()=>props.progress>=3?'v':''),toAccountId=selectedContractorValue
let selectedProjectId=computed(()=>props.progress>=4?'v':''),selectedProjectIds=computed(()=>props.progress>=4?['v']:[]),selectedCategoryId=selectedProjectId,selectedCategoryIds=selectedProjectIds,categoryId=isTransfer?'v':''

return (_ctx, _cache) => {
  const _component_InfoModal = _resolveComponent("InfoModal")
  const _component_ConfirmationPopup = _resolveComponent("ConfirmationPopup")

  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["popup-overlay", { 'keyboard-navigation': _ctx.keyboardNavigation }]),
    onClick: _cache[43] || (_cache[43] = _withModifiers((...args) => (_ctx.closePopup && _ctx.closePopup(...args)), ["self"]))
  }, [
    _createElementVNode("div", _hoisted_1, [
      _createElementVNode("div", _hoisted_2, [
        _createElementVNode("h3", null, _toDisplayString(_unref(title)), 1 /* TEXT */),
        _renderSlot(_ctx.$slots, "header-actions", {}, () => [
          _createElementVNode("button", {
            type: "button",
            class: "operation-close",
            "aria-label": "Закрыть операцию",
            title: "Закрыть",
            onClick: _cache[0] || (_cache[0] = (...args) => (_ctx.closePopup && _ctx.closePopup(...args)))
          }, [
            _createVNode(_unref(UiIcon), { name: "close" })
          ])
        ])
      ]),
      _renderSlot(_ctx.$slots, "operation-meta"),
      _createElementVNode("div", {
        class: _normalizeClass(["custom-input-box input-spacing", { 'has-value': !!_unref(amount) }])
      }, [
        _createElementVNode("div", _hoisted_3, [
          _withDirectives(_createElementVNode("input", {
            type: "text",
            inputmode: "decimal",
            "onUpdate:modelValue": _cache[1] || (_cache[1] = $event => (_isRef(amount) ? (amount).value = $event : amount = $event)),
            placeholder: "0 ₸",
            class: "real-input",
            "aria-label": "Сумма, ₸",
            ref: "amountInput",
            onInput: _cache[2] || (_cache[2] = (...args) => (_ctx.onAmountInput && _ctx.onAmountInput(...args))),
            disabled: _ctx.isProtectedMode || _ctx.isReadOnly
          }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_4), [
            [_vModelText, _unref(amount)]
          ])
        ])
      ], 2 /* CLASS */),
      _createCommentVNode(" СЧЕТ "),
      (!_ctx.isCreatingAccount)
        ? (_openBlock(), _createElementBlock("div", {
            key: 0,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedAccountId),
              "onUpdate:modelValue": _cache[5] || (_cache[5] = $event => (_isRef(selectedAccountId) ? (selectedAccountId).value = $event : selectedAccountId = $event)),
              options: _unref(accountOptions),
              placeholder: "В кошелёк",
              label: "В кошелёк",
              onChange: _ctx.handleAccountChange,
              disabled: _ctx.isReadOnly
            }, _createSlots({ _: 2 /* DYNAMIC */ }, [
              (_ctx.canManageAccounts)
                ? {
                    name: "action-item",
                    fn: _withCtx(() => [
                      _createElementVNode("div", _hoisted_5, [
                        _createElementVNode("button", {
                          onClick: _cache[3] || (_cache[3] = (...args) => (_ctx.showAccountInput && _ctx.showAccountInput(...args))),
                          class: "btn-dual-action left"
                        }, "Создать кошелёк"),
                        _createElementVNode("button", {
                          onClick: _cache[4] || (_cache[4] = (...args) => (_ctx.openCashChoice && _ctx.openCashChoice(...args))),
                          class: "btn-dual-action right"
                        }, " Наличный кошелёк")
                      ])
                    ]),
                    key: "0"
                  }
                : undefined
            ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : (_openBlock(), _createElementBlock("div", _hoisted_6, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => ((_ctx.newAccountName) = $event)),
              placeholder: _ctx.accountCreationPlaceholder,
              ref: "newAccountInput",
              onKeyup: [
                _cache[7] || (_cache[7] = _withKeys((...args) => (_ctx.saveNewAccount && _ctx.saveNewAccount(...args)), ["enter"])),
                _cache[8] || (_cache[8] = _withKeys((...args) => (_ctx.cancelCreateAccount && _ctx.cancelCreateAccount(...args)), ["esc"]))
              ],
              onBlur: _cache[9] || (_cache[9] = (...args) => (_ctx.handleAccountInputBlur && _ctx.handleAccountInputBlur(...args))),
              onFocus: _cache[10] || (_cache[10] = (...args) => (_ctx.handleAccountInputFocus && _ctx.handleAccountInputFocus(...args)))
            }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_7), [
              [_vModelText, _ctx.newAccountName]
            ]),
            _createElementVNode("button", {
              onClick: _cache[11] || (_cache[11] = (...args) => (_ctx.saveNewAccount && _ctx.saveNewAccount(...args))),
              class: "btn-inline-save"
            }, "✓"),
            _createElementVNode("button", {
              type: "button",
              onClick: _cache[12] || (_cache[12] = (...args) => (_ctx.cancelCreateAccount && _ctx.cancelCreateAccount(...args))),
              class: "btn-inline-cancel ui-icon-button",
              "aria-label": "Отменить"
            }, [
              _createVNode(_unref(UiIcon), { name: "close" })
            ]),
            (_ctx.showAccountSuggestions && _ctx.accountSuggestionsList.length)
              ? (_openBlock(), _createElementBlock("ul", _hoisted_8, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.accountSuggestionsList, (acc, i) => {
                    return (_openBlock(), _createElementBlock("li", {
                      key: i,
                      onMousedown: _withModifiers($event => (_ctx.selectAccountSuggestion(acc)), ["prevent"])
                    }, _toDisplayString(acc.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_9))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true)
          ])),
      _createCommentVNode(" ВЛАДЕЛЕЦ СЧЁТА "),
      _createCommentVNode(" КОНТРАГЕНТ "),
      (!_ctx.showCreateContractorModal)
        ? (_openBlock(), _createElementBlock("div", _hoisted_10, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              searchable: "",
              modelValue: _unref(selectedContractorValue),
              "onUpdate:modelValue": _cache[13] || (_cache[13] = $event => (_isRef(selectedContractorValue) ? (selectedContractorValue).value = $event : selectedContractorValue = $event)),
              options: _unref(contractorOptions),
              placeholder: "От кого",
              label: "От кого"
            }, _createSlots({ _: 2 /* DYNAMIC */ }, [
              (!_unref(mainStore).chatFinance)
                ? {
                    name: "action-item",
                    fn: _withCtx(({ query }) => [
                      _createElementVNode("div", _hoisted_11, [
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openCreateContractorModal('contractor', query)),
                          class: "btn-dual-action left"
                        }, "+ Созд. контрагента", 8 /* PROPS */, _hoisted_12),
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openCreateContractorModal('individual', query)),
                          class: "btn-dual-action right"
                        }, "+ Созд. физлицо", 8 /* PROPS */, _hoisted_13)
                      ])
                    ]),
                    key: "0"
                  }
                : undefined
            ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options"])
          ]))
        : (_openBlock(), _createElementBlock("div", _hoisted_14, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              "onUpdate:modelValue": _cache[14] || (_cache[14] = $event => ((_ctx.newContractorNameInput) = $event)),
              placeholder: _ctx.contractorTypeToCreate === 'contractor' ? 'Название организации' : 'Имя Физлица',
              ref: "newContractorInputRef",
              onKeyup: [
                _cache[15] || (_cache[15] = _withKeys((...args) => (_ctx.saveNewContractorModal && _ctx.saveNewContractorModal(...args)), ["enter"])),
                _cache[16] || (_cache[16] = _withKeys((...args) => (_ctx.cancelCreateContractorModal && _ctx.cancelCreateContractorModal(...args)), ["esc"]))
              ],
              onBlur: _cache[17] || (_cache[17] = (...args) => (_ctx.handleContractorInputBlur && _ctx.handleContractorInputBlur(...args))),
              onFocus: _cache[18] || (_cache[18] = (...args) => (_ctx.handleContractorInputFocus && _ctx.handleContractorInputFocus(...args))),
              autocomplete: "off"
            }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_15), [
              [_vModelText, _ctx.newContractorNameInput]
            ]),
            _createElementVNode("button", {
              onClick: _cache[19] || (_cache[19] = (...args) => (_ctx.saveNewContractorModal && _ctx.saveNewContractorModal(...args))),
              class: "btn-inline-save"
            }, "✓"),
            _createElementVNode("button", {
              type: "button",
              onClick: _cache[20] || (_cache[20] = (...args) => (_ctx.cancelCreateContractorModal && _ctx.cancelCreateContractorModal(...args))),
              class: "btn-inline-cancel ui-icon-button",
              "aria-label": "Отменить"
            }, [
              _createVNode(_unref(UiIcon), { name: "close" })
            ]),
            (_ctx.showContractorBankSuggestions && _ctx.contractorBankSuggestionsList.length)
              ? (_openBlock(), _createElementBlock("ul", _hoisted_16, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.contractorBankSuggestionsList, (bank, idx) => {
                    return (_openBlock(), _createElementBlock("li", {
                      key: idx,
                      onMousedown: _withModifiers($event => (_ctx.selectContractorBankSuggestion(bank)), ["prevent"])
                    }, _toDisplayString(bank.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_17))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true)
          ])),
      (_ctx.isManagedCounterparty)
        ? (_openBlock(), _createElementBlock("div", _hoisted_18, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _ctx.purchaseAccountId,
              "onUpdate:modelValue": _cache[21] || (_cache[21] = $event => ((_ctx.purchaseAccountId) = $event)),
              options: _ctx.purchaseAccountOptions,
              label: "Второй кошелёк",
              placeholder: "Второй кошелёк",
              disabled: _ctx.isReadOnly
            }, null, 8 /* PROPS */, ["modelValue", "options", "disabled"])
          ]))
        : _createCommentVNode("v-if", true),
      (!_ctx.isCreatingProject)
        ? (_openBlock(), _createElementBlock("div", {
            key: 5,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedProjectIds),
              "onUpdate:modelValue": _cache[22] || (_cache[22] = $event => (_isRef(selectedProjectIds) ? (selectedProjectIds).value = $event : selectedProjectIds = $event)),
              multiple: true,
              "multiple-on-demand": "",
              options: _unref(projectOptions),
              placeholder: "Проект",
              label: "Проект",
              onChange: _ctx.handleProjectChange,
              disabled: _ctx.isReadOnly
            }, null, 8 /* PROPS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : (_openBlock(), _createElementBlock("div", _hoisted_19, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              "onUpdate:modelValue": _cache[23] || (_cache[23] = $event => ((_ctx.newProjectName) = $event)),
              placeholder: "Название проекта",
              ref: "newProjectInput",
              onKeyup: [
                _cache[24] || (_cache[24] = _withKeys((...args) => (_ctx.saveNewProject && _ctx.saveNewProject(...args)), ["enter"])),
                _cache[25] || (_cache[25] = _withKeys((...args) => (_ctx.cancelCreateProject && _ctx.cancelCreateProject(...args)), ["esc"]))
              ]
            }, null, 544 /* NEED_HYDRATION, NEED_PATCH */), [
              [_vModelText, _ctx.newProjectName]
            ]),
            _createElementVNode("button", {
              onClick: _cache[26] || (_cache[26] = (...args) => (_ctx.saveNewProject && _ctx.saveNewProject(...args))),
              class: "btn-inline-save"
            }, "✓"),
            _createElementVNode("button", {
              type: "button",
              onClick: _cache[27] || (_cache[27] = (...args) => (_ctx.cancelCreateProject && _ctx.cancelCreateProject(...args))),
              class: "btn-inline-cancel ui-icon-button",
              "aria-label": "Отменить"
            }, [
              _createVNode(_unref(UiIcon), { name: "close" })
            ])
          ])),
      _createCommentVNode(" КАТЕГОРИЯ "),
      (!_ctx.isCreatingCategory)
        ? (_openBlock(), _createElementBlock("div", _hoisted_20, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedCategoryId),
              "onUpdate:modelValue": _cache[28] || (_cache[28] = $event => (_isRef(selectedCategoryId) ? (selectedCategoryId).value = $event : selectedCategoryId = $event)),
              options: _unref(categoryOptions),
              placeholder: "Категория",
              label: "Категория",
              onChange: _ctx.handleCategoryChange
            }, null, 8 /* PROPS */, ["modelValue", "options", "onChange"])
          ]))
        : (_openBlock(), _createElementBlock("div", _hoisted_21, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              "onUpdate:modelValue": _cache[29] || (_cache[29] = $event => ((_ctx.newCategoryName) = $event)),
              placeholder: "Название категории",
              ref: "newCategoryInput",
              onKeyup: [
                _cache[30] || (_cache[30] = _withKeys((...args) => (_ctx.saveNewCategory && _ctx.saveNewCategory(...args)), ["enter"])),
                _cache[31] || (_cache[31] = _withKeys((...args) => (_ctx.cancelCreateCategory && _ctx.cancelCreateCategory(...args)), ["esc"]))
              ],
              onBlur: _cache[32] || (_cache[32] = (...args) => (_ctx.handleCategoryInputBlur && _ctx.handleCategoryInputBlur(...args))),
              onFocus: _cache[33] || (_cache[33] = (...args) => (_ctx.handleCategoryInputFocus && _ctx.handleCategoryInputFocus(...args)))
            }, null, 544 /* NEED_HYDRATION, NEED_PATCH */), [
              [_vModelText, _ctx.newCategoryName]
            ]),
            _createElementVNode("button", {
              onClick: _cache[34] || (_cache[34] = (...args) => (_ctx.saveNewCategory && _ctx.saveNewCategory(...args))),
              class: "btn-inline-save"
            }, "✓"),
            _createElementVNode("button", {
              type: "button",
              onClick: _cache[35] || (_cache[35] = (...args) => (_ctx.cancelCreateCategory && _ctx.cancelCreateCategory(...args))),
              class: "btn-inline-cancel ui-icon-button",
              "aria-label": "Отменить"
            }, [
              _createVNode(_unref(UiIcon), { name: "close" })
            ]),
            (_ctx.showCategorySuggestions && _ctx.categorySuggestionsList.length)
              ? (_openBlock(), _createElementBlock("ul", _hoisted_22, [
                  (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.categorySuggestionsList, (c, i) => {
                    return (_openBlock(), _createElementBlock("li", {
                      key: i,
                      onMousedown: _withModifiers($event => (_ctx.selectCategorySuggestion(c)), ["prevent"])
                    }, _toDisplayString(c.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_23))
                  }), 128 /* KEYED_FRAGMENT */))
                ]))
              : _createCommentVNode("v-if", true)
          ])),
      _createVNode(_unref(BaseSelect), {
        options: [],
        placeholder: "Без подкатегории"
      }),
      _renderSlot(_ctx.$slots, "task-field", {}, () => [
        _createVNode(_unref(BaseSelect), {
          options: [],
          placeholder: "Без задачи"
        })
      ]),
      _withDirectives(_createElementVNode("textarea", {
        "onUpdate:modelValue": _cache[36] || (_cache[36] = $event => ((_ctx.comment) = $event)),
        class: "operation-comment",
        placeholder: "Комментарий",
        "aria-label": "Комментарий к доходу",
        maxlength: "10000",
        rows: "1",
        disabled: _ctx.isReadOnly
      }, null, 8 /* PROPS */, _hoisted_24), [
        [_vModelText, _ctx.comment]
      ]),
      _cache[47] || (_cache[47] = _createElementVNode("textarea", {
        class: "operation-comment",
        placeholder: "Описание",
        rows: "2"
      }, null, -1 /* CACHED */)),
      _createElementVNode("div", {
        class: _normalizeClass(["custom-input-box input-spacing has-value date-box", { 'is-disabled': _ctx.isProtectedMode }])
      }, [
        _createElementVNode("div", _hoisted_25, [
          _createElementVNode("div", _hoisted_26, [
            _createElementVNode("span", _hoisted_27, _toDisplayString(_unref(toDisplayDate)(_unref(editableDate))), 1 /* TEXT */),
            _createElementVNode("span", {
              class: _normalizeClass(["date-badge", _unref(isFutureDate) ? 'plan-badge' : 'fact-badge'])
            }, _toDisplayString(_unref(isFutureDate) ? 'ПЛАН' : 'ФАКТ'), 3 /* TEXT, CLASS */),
            _withDirectives(_createElementVNode("input", {
              type: "date",
              "aria-label": "Дата операции",
              "onUpdate:modelValue": _cache[37] || (_cache[37] = $event => (_isRef(editableDate) ? (editableDate).value = $event : editableDate = $event)),
              class: "real-input date-overlay",
              min: _ctx.effectiveMinAllowedDate ? _ctx.toInputDate(_ctx.effectiveMinAllowedDate) : null,
              max: _ctx.effectiveMaxAllowedDate ? _ctx.toInputDate(_ctx.effectiveMaxAllowedDate) : null,
              disabled: _ctx.isProtectedMode || _ctx.isReadOnly
            }, null, 8 /* PROPS */, _hoisted_28), [
              [_vModelText, _unref(editableDate)]
            ]),
            _cache[44] || (_cache[44] = _createStaticVNode("<svg class=\"calendar-icon-svg\" viewBox=\"0 0 24 24\" data-v-ixincomepopup><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\" data-v-ixincomepopup></rect><line x1=\"16\" y1=\"2\" x2=\"16\" y2=\"6\" data-v-ixincomepopup></line><line x1=\"8\" y1=\"2\" x2=\"8\" y2=\"6\" data-v-ixincomepopup></line><line x1=\"3\" y1=\"10\" x2=\"21\" y2=\"10\" data-v-ixincomepopup></line></svg>", 1))
          ])
        ])
      ], 2 /* CLASS */),
      _createElementVNode("div", _hoisted_29, [
        (!_ctx.isProtectedMode && _unref(canEdit))
          ? (_openBlock(), _createElementBlock("button", {
              key: 0,
              class: _normalizeClass(["btn-submit save-wide", _unref(mainButtonClass)]),
              onClick: _cache[38] || (_cache[38] = (...args) => (_ctx.handleMainAction && _ctx.handleMainAction(...args))),
              disabled: _ctx.isSaving || _ctx.isInlineSaving
            }, _toDisplayString(_unref(mainButtonText)), 11 /* TEXT, CLASS, PROPS */, _hoisted_30))
          : (!_unref(canEdit))
            ? (_openBlock(), _createElementBlock("div", _hoisted_31, _toDisplayString(_unref(mainStore).chatFinance ? 'Режим просмотра' : `Режим просмотра (${_unref(mainStore).workspaceRole})`), 1 /* TEXT */))
            : (_openBlock(), _createElementBlock("div", _hoisted_32, "Только чтение")),
        (_unref(props).operationToEdit && !_ctx.isCloneMode && !_unref(props).submitOperation)
          ? (_openBlock(), _createElementBlock("div", _hoisted_33, [
              (_unref(canEdit))
                ? (_openBlock(), _createElementBlock("button", {
                    key: 0,
                    class: "icon-btn copy-btn",
                    title: "Копировать",
                    onClick: _cache[39] || (_cache[39] = (...args) => (_ctx.handleCopyClick && _ctx.handleCopyClick(...args))),
                    disabled: _ctx.isSaving
                  }, [...(_cache[45] || (_cache[45] = [
                    _createElementVNode("svg", {
                      class: "icon",
                      viewBox: "0 0 24 24"
                    }, [
                      _createElementVNode("path", { d: "M16 1H4a2 2 0 0 0-2 2v12h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 17H8V7h11v15Z" })
                    ], -1 /* CACHED */)
                  ]))], 8 /* PROPS */, _hoisted_34))
                : _createCommentVNode("v-if", true),
              (_unref(canDelete))
                ? (_openBlock(), _createElementBlock("button", {
                    key: 1,
                    class: "icon-btn delete-btn",
                    title: "Удалить",
                    onClick: _cache[40] || (_cache[40] = (...args) => (_ctx.handleDeleteClick && _ctx.handleDeleteClick(...args))),
                    disabled: _ctx.isSaving
                  }, [...(_cache[46] || (_cache[46] = [
                    _createElementVNode("svg", {
                      class: "icon-stroke",
                      viewBox: "0 0 24 24",
                      fill: "none",
                      stroke: "#333",
                      "stroke-width": "2",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    }, [
                      _createElementVNode("polyline", { points: "3 6 5 6 21 6" }),
                      _createElementVNode("path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" })
                    ], -1 /* CACHED */)
                  ]))], 8 /* PROPS */, _hoisted_35))
                : _createCommentVNode("v-if", true)
            ]))
          : _createCommentVNode("v-if", true)
      ])
    ]),
    _createCommentVNode(" Removed: Cash choice modal "),
    (_ctx.showInfoModal)
      ? (_openBlock(), _createBlock(_component_InfoModal, {
          key: 0,
          title: _ctx.infoModalTitle,
          message: _ctx.infoModalMessage,
          onClose: _cache[41] || (_cache[41] = $event => (_ctx.showInfoModal = false))
        }, null, 8 /* PROPS */, ["title", "message"]))
      : _createCommentVNode("v-if", true),
    (_ctx.showDeleteConfirm)
      ? (_openBlock(), _createBlock(_component_ConfirmationPopup, {
          key: 1,
          title: "Подтвердите удаление",
          message: _unref(props).operationToEdit?.purchaseGroupId ? 'Удалить связанный расход и доход?' : 'Вы уверены, что хотите удалить эту операцию?',
          confirmText: "Да, удалить",
          onClose: _cache[42] || (_cache[42] = $event => (_ctx.showDeleteConfirm = false)),
          onConfirm: _ctx.confirmDelete
        }, null, 8 /* PROPS */, ["message", "onConfirm"]))
      : _createCommentVNode("v-if", true)
  ], 2 /* CLASS */))
}
}

}
component.__scopeId="data-v-ixincomepopup";export default component;
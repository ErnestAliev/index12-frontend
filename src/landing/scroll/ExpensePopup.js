import { unref as _unref, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, openBlock as _openBlock, createElementBlock as _createElementBlock, normalizeClass as _normalizeClass, createCommentVNode as _createCommentVNode, renderSlot as _renderSlot, createVNode as _createVNode, isRef as _isRef, vModelText as _vModelText, withDirectives as _withDirectives, withCtx as _withCtx, createSlots as _createSlots, withKeys as _withKeys, renderList as _renderList, Fragment as _Fragment, withModifiers as _withModifiers, resolveComponent as _resolveComponent, createBlock as _createBlock, createStaticVNode as _createStaticVNode } from "vue"

const _hoisted_1 = { class: "popup-content financial-operation-popup theme-expense" }
const _hoisted_2 = { class: "header-row" }
const _hoisted_3 = ["disabled"]
const _hoisted_4 = { class: "input-inner-content" }
const _hoisted_5 = ["disabled"]
const _hoisted_6 = {
  key: 1,
  class: "offset-hint"
}
const _hoisted_7 = { class: "dual-action-row" }
const _hoisted_8 = {
  key: 3,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_9 = ["placeholder"]
const _hoisted_10 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_11 = ["onMousedown"]
const _hoisted_12 = { class: "dual-action-row" }
const _hoisted_13 = ["onClick"]
const _hoisted_14 = ["onClick"]
const _hoisted_15 = {
  key: 5,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_16 = ["placeholder"]
const _hoisted_17 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_18 = ["onMousedown"]
const _hoisted_19 = {
  key: 6,
  class: "input-spacing"
}
const _hoisted_20 = {
  key: 9,
  class: "inline-create-form input-spacing"
}
const _hoisted_21 = {
  key: 11,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_22 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_23 = ["onMousedown"]
const _hoisted_24 = ["disabled"]
const _hoisted_25 = { class: "custom-input-box input-spacing has-value date-box" }
const _hoisted_26 = { class: "input-inner-content" }
const _hoisted_27 = { class: "date-display-row" }
const _hoisted_28 = { class: "date-value-text" }
const _hoisted_29 = ["min", "max", "disabled"]
const _hoisted_30 = {
  key: 12,
  class: "error"
}
const _hoisted_31 = { class: "popup-actions-row" }
const _hoisted_32 = ["disabled"]
const _hoisted_33 = {
  key: 1,
  class: "read-only-info"
}
const _hoisted_34 = {
  key: 2,
  class: "icon-actions"
}
const _hoisted_35 = ["disabled"]
const _hoisted_36 = ["disabled"]
const _hoisted_37 = { class: "warning-box" }
const _hoisted_38 = { class: "warning-text" }
const _hoisted_39 = { class: "warning-actions" }

import UiIcon from './UiIcon.js'
import BaseSelect from './BaseSelect.js'
import {computed} from 'vue'

const component = {
  __name: 'ExpensePopup',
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
  const _component_ConfirmationPopup = _resolveComponent("ConfirmationPopup")
  const _component_InfoModal = _resolveComponent("InfoModal")
  const _component_CreditWizardPopup = _resolveComponent("CreditWizardPopup")

  return (_openBlock(), _createElementBlock("div", {
    class: _normalizeClass(["popup-overlay", { 'keyboard-navigation': _ctx.keyboardNavigation }]),
    onClick: _cache[49] || (_cache[49] = _withModifiers($event => (_ctx.$emit('close')), ["self"]))
  }, [
    _createElementVNode("div", _hoisted_1, [
      _createElementVNode("div", _hoisted_2, [
        _createElementVNode("h3", null, _toDisplayString(_unref(title)), 1 /* TEXT */),
        (!_unref(mainStore).chatFinance)
          ? (_openBlock(), _createElementBlock("button", {
              key: 0,
              class: _normalizeClass(["offset-toggle-btn", { active: _ctx.isIncomeOffsetMode }]),
              onClick: _cache[0] || (_cache[0] = (...args) => (_ctx.toggleIncomeOffsetMode && _ctx.toggleIncomeOffsetMode(...args))),
              disabled: _ctx.isReadOnly || (_ctx.isEditMode && _unref(props).operationToEdit?.offsetIncomeId),
              title: "Взаимовычет: привязать расход к доходу"
            }, [...(_cache[50] || (_cache[50] = [
              _createElementVNode("svg", {
                viewBox: "0 0 24 24",
                class: "offset-icon"
              }, [
                _createElementVNode("path", {
                  d: "M5 12h14M12 5v14M8 4l-4 4m0 0 4 4M16 16l4-4m0 0-4-4",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  fill: "none",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round"
                })
              ], -1 /* CACHED */),
              _createElementVNode("span", { class: "offset-label" }, "Взаимовычет", -1 /* CACHED */)
            ]))], 10 /* CLASS, PROPS */, _hoisted_3))
          : _createCommentVNode("v-if", true),
        _renderSlot(_ctx.$slots, "header-actions", {}, () => [
          _createElementVNode("button", {
            type: "button",
            class: "operation-close",
            "aria-label": "Закрыть операцию",
            title: "Закрыть",
            onClick: _cache[1] || (_cache[1] = $event => (_ctx.emit('close')))
          }, [
            _createVNode(_unref(UiIcon), { name: "close" })
          ])
        ])
      ]),
      _renderSlot(_ctx.$slots, "operation-meta"),
      _createCommentVNode(" СУММА "),
      _createElementVNode("div", {
        class: _normalizeClass(["custom-input-box input-spacing", { 'has-value': !!_unref(amount) }])
      }, [
        _createElementVNode("div", _hoisted_4, [
          _withDirectives(_createElementVNode("input", {
            type: "text",
            inputmode: "decimal",
            "onUpdate:modelValue": _cache[2] || (_cache[2] = $event => (_isRef(amount) ? (amount).value = $event : amount = $event)),
            placeholder: "0 ₸",
            class: "real-input",
            "aria-label": "Сумма, ₸",
            ref: "amountInput",
            onInput: _cache[3] || (_cache[3] = (...args) => (_ctx.onAmountInput && _ctx.onAmountInput(...args))),
            disabled: _ctx.isReadOnly
          }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_5), [
            [_vModelText, _unref(amount)]
          ])
        ])
      ], 2 /* CLASS */),
      (_ctx.projectedBalanceAfterExpense)
        ? (_openBlock(), _createElementBlock("div", {
            key: 0,
            class: _normalizeClass(["validation-error", { 'validation-warning': !_ctx.projectedBalanceAfterExpense.willBeNegative }])
          }, " После расхода: " + _toDisplayString(_ctx.formatNumber(Math.round(_ctx.projectedBalanceAfterExpense.nextBalance))) + " ₸ ", 3 /* TEXT, CLASS */))
        : _createCommentVNode("v-if", true),
      (_ctx.isIncomeOffsetMode && _ctx.selectedIncomeOp)
        ? (_openBlock(), _createElementBlock("div", _hoisted_6, " Доход уменьшится на " + _toDisplayString(_ctx.formatNumber(Math.round(_ctx.currentAmountNumeric))) + " ₸ и станет = " + _toDisplayString(_ctx.formatNumber(Math.round(_ctx.projectedIncomeAfterOffset))) + " ₸ ", 1 /* TEXT */))
        : _createCommentVNode("v-if", true),
      _createCommentVNode(" СЧЕТ "),
      (!_ctx.isIncomeOffsetMode && !_ctx.isCreatingAccount)
        ? (_openBlock(), _createElementBlock("div", {
            key: 2,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedAccountId),
              "onUpdate:modelValue": _cache[6] || (_cache[6] = $event => (_isRef(selectedAccountId) ? (selectedAccountId).value = $event : selectedAccountId = $event)),
              options: _unref(accountOptions),
              placeholder: "Кошелёк списания",
              label: "Кошелёк списания",
              onChange: _ctx.handleAccountChange,
              disabled: _ctx.isReadOnly
            }, _createSlots({ _: 2 /* DYNAMIC */ }, [
              (_unref(permissions).isAdmin.value)
                ? {
                    name: "action-item",
                    fn: _withCtx(() => [
                      _createElementVNode("div", _hoisted_7, [
                        _createElementVNode("button", {
                          onClick: _cache[4] || (_cache[4] = (...args) => (_ctx.showAccountInput && _ctx.showAccountInput(...args))),
                          class: "btn-dual-action left"
                        }, "Создать кошелёк"),
                        _createElementVNode("button", {
                          onClick: _cache[5] || (_cache[5] = (...args) => (_ctx.showCashRegisterInput && _ctx.showCashRegisterInput(...args))),
                          class: "btn-dual-action right"
                        }, "Наличный кошелёк")
                      ])
                    ]),
                    key: "0"
                  }
                : undefined
            ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : (!_ctx.isIncomeOffsetMode)
          ? (_openBlock(), _createElementBlock("div", _hoisted_8, [
              _withDirectives(_createElementVNode("input", {
                type: "text",
                "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => ((_ctx.newAccountName) = $event)),
                placeholder: _ctx.accountCreationPlaceholder,
                ref: "newAccountInput",
                onKeyup: [
                  _cache[8] || (_cache[8] = _withKeys((...args) => (_ctx.saveNewAccount && _ctx.saveNewAccount(...args)), ["enter"])),
                  _cache[9] || (_cache[9] = _withKeys((...args) => (_ctx.cancelCreateAccount && _ctx.cancelCreateAccount(...args)), ["esc"]))
                ],
                onBlur: _cache[10] || (_cache[10] = (...args) => (_ctx.handleAccountInputBlur && _ctx.handleAccountInputBlur(...args))),
                onFocus: _cache[11] || (_cache[11] = (...args) => (_ctx.handleAccountInputFocus && _ctx.handleAccountInputFocus(...args)))
              }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_9), [
                [_vModelText, _ctx.newAccountName]
              ]),
              _createElementVNode("button", {
                onClick: _cache[12] || (_cache[12] = (...args) => (_ctx.saveNewAccount && _ctx.saveNewAccount(...args))),
                class: "btn-inline-save"
              }, "✓"),
              _createElementVNode("button", {
                type: "button",
                onClick: _cache[13] || (_cache[13] = (...args) => (_ctx.cancelCreateAccount && _ctx.cancelCreateAccount(...args))),
                class: "btn-inline-cancel ui-icon-button",
                "aria-label": "Отменить"
              }, [
                _createVNode(_unref(UiIcon), { name: "close" })
              ]),
              (_ctx.showAccountSuggestions && _ctx.accountSuggestionsList.length)
                ? (_openBlock(), _createElementBlock("ul", _hoisted_10, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.accountSuggestionsList, (acc, i) => {
                      return (_openBlock(), _createElementBlock("li", {
                        key: i,
                        onMousedown: _withModifiers($event => (_ctx.selectAccountSuggestion(acc)), ["prevent"])
                      }, _toDisplayString(acc.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_11))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]))
                : _createCommentVNode("v-if", true)
            ]))
          : _createCommentVNode("v-if", true),
      _createCommentVNode(" ВЛАДЕЛЕЦ СЧЁТА "),
      _createCommentVNode(" КОНТРАГЕНТ (Кому) "),
      (!_ctx.isIncomeOffsetMode && !_ctx.showCreateContractorModal)
        ? (_openBlock(), _createElementBlock("div", {
            key: 4,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly || _ctx.isOffsetEditLocked }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              searchable: "",
              modelValue: _unref(selectedContractorValue),
              "onUpdate:modelValue": _cache[14] || (_cache[14] = $event => (_isRef(selectedContractorValue) ? (selectedContractorValue).value = $event : selectedContractorValue = $event)),
              options: _unref(contractorOptions),
              placeholder: "Кому (Контрагент)",
              label: "Кому (Контрагент)",
              disabled: _ctx.isReadOnly || _ctx.isOffsetEditLocked
            }, _createSlots({ _: 2 /* DYNAMIC */ }, [
              (_unref(canEdit) && !_unref(mainStore).chatFinance)
                ? {
                    name: "action-item",
                    fn: _withCtx(({ query }) => [
                      _createElementVNode("div", _hoisted_12, [
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openCreateContractorModal('contractor', query)),
                          class: "btn-dual-action left"
                        }, "+ Созд. контрагента", 8 /* PROPS */, _hoisted_13),
                        _createElementVNode("button", {
                          onClick: $event => (_ctx.openCreateContractorModal('individual', query)),
                          class: "btn-dual-action right"
                        }, "+ Созд. физлицо", 8 /* PROPS */, _hoisted_14)
                      ])
                    ]),
                    key: "0"
                  }
                : undefined
            ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options", "disabled"])
          ], 2 /* CLASS */))
        : (!_ctx.isIncomeOffsetMode)
          ? (_openBlock(), _createElementBlock("div", _hoisted_15, [
              _withDirectives(_createElementVNode("input", {
                type: "text",
                "onUpdate:modelValue": _cache[15] || (_cache[15] = $event => ((_ctx.newContractorNameInput) = $event)),
                placeholder: _ctx.contractorTypeToCreate === 'contractor' ? 'Название организации' : 'Имя Физлица',
                ref: "newContractorInputRef",
                onKeyup: [
                  _cache[16] || (_cache[16] = _withKeys((...args) => (_ctx.saveNewContractorModal && _ctx.saveNewContractorModal(...args)), ["enter"])),
                  _cache[17] || (_cache[17] = _withKeys((...args) => (_ctx.cancelCreateContractorModal && _ctx.cancelCreateContractorModal(...args)), ["esc"]))
                ],
                onBlur: _cache[18] || (_cache[18] = (...args) => (_ctx.handleContractorInputBlur && _ctx.handleContractorInputBlur(...args))),
                onFocus: _cache[19] || (_cache[19] = (...args) => (_ctx.handleContractorInputFocus && _ctx.handleContractorInputFocus(...args))),
                autocomplete: "off"
              }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_16), [
                [_vModelText, _ctx.newContractorNameInput]
              ]),
              _createElementVNode("button", {
                onClick: _cache[20] || (_cache[20] = (...args) => (_ctx.saveNewContractorModal && _ctx.saveNewContractorModal(...args))),
                class: "btn-inline-save"
              }, "✓"),
              _createElementVNode("button", {
                type: "button",
                onClick: _cache[21] || (_cache[21] = (...args) => (_ctx.cancelCreateContractorModal && _ctx.cancelCreateContractorModal(...args))),
                class: "btn-inline-cancel ui-icon-button",
                "aria-label": "Отменить"
              }, [
                _createVNode(_unref(UiIcon), { name: "close" })
              ]),
              (_ctx.showContractorBankSuggestions && _ctx.contractorBankSuggestionsList.length > 0)
                ? (_openBlock(), _createElementBlock("ul", _hoisted_17, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.contractorBankSuggestionsList, (bank, idx) => {
                      return (_openBlock(), _createElementBlock("li", {
                        key: idx,
                        onMousedown: _withModifiers($event => (_ctx.selectContractorBankSuggestion(bank)), ["prevent"])
                      }, _toDisplayString(bank.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_18))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]))
                : _createCommentVNode("v-if", true)
            ]))
          : _createCommentVNode("v-if", true),
      (_ctx.isManagedCounterparty)
        ? (_openBlock(), _createElementBlock("div", _hoisted_19, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _ctx.purchaseAccountId,
              "onUpdate:modelValue": _cache[22] || (_cache[22] = $event => ((_ctx.purchaseAccountId) = $event)),
              options: _ctx.purchaseAccountOptions,
              label: "Кошелёк зачисления",
              placeholder: "Кошелёк зачисления",
              disabled: _ctx.isReadOnly
            }, null, 8 /* PROPS */, ["modelValue", "options", "disabled"])
          ]))
        : _createCommentVNode("v-if", true),
      _createCommentVNode(" Взаимозачет: выбор дохода "),
      (_ctx.isIncomeOffsetMode)
        ? (_openBlock(), _createElementBlock("div", {
            key: 7,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _ctx.selectedIncomeOpId,
              "onUpdate:modelValue": _cache[23] || (_cache[23] = $event => ((_ctx.selectedIncomeOpId) = $event)),
              options: _ctx.incomeOffsetOptions,
              placeholder: "Вычет из операции доход",
              label: "Вычет из операции доход",
              onChange: _ctx.handleIncomeSelect,
              disabled: _ctx.isReadOnly
            }, null, 8 /* PROPS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : _createCommentVNode("v-if", true),
      _createCommentVNode(" ПРОЕКТ "),
      (!_ctx.isIncomeOffsetMode && !_ctx.isCreatingProject)
        ? (_openBlock(), _createElementBlock("div", {
            key: 8,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedProjectIds),
              "onUpdate:modelValue": _cache[24] || (_cache[24] = $event => (_isRef(selectedProjectIds) ? (selectedProjectIds).value = $event : selectedProjectIds = $event)),
              multiple: true,
              "multiple-on-demand": "",
              options: _unref(projectOptions),
              placeholder: "Проект",
              label: "Проект",
              onChange: _ctx.handleProjectChange,
              disabled: _ctx.isReadOnly || _unref(props).operationToEdit?.isSplitChild
            }, null, 8 /* PROPS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : (!_ctx.isIncomeOffsetMode)
          ? (_openBlock(), _createElementBlock("div", _hoisted_20, [
              _withDirectives(_createElementVNode("input", {
                type: "text",
                "onUpdate:modelValue": _cache[25] || (_cache[25] = $event => ((_ctx.newProjectName) = $event)),
                placeholder: "Название проекта",
                ref: "newProjectInput",
                onKeyup: [
                  _cache[26] || (_cache[26] = _withKeys((...args) => (_ctx.saveNewProject && _ctx.saveNewProject(...args)), ["enter"])),
                  _cache[27] || (_cache[27] = _withKeys((...args) => (_ctx.cancelCreateProject && _ctx.cancelCreateProject(...args)), ["esc"]))
                ]
              }, null, 544 /* NEED_HYDRATION, NEED_PATCH */), [
                [_vModelText, _ctx.newProjectName]
              ]),
              _createElementVNode("button", {
                onClick: _cache[28] || (_cache[28] = (...args) => (_ctx.saveNewProject && _ctx.saveNewProject(...args))),
                class: "btn-inline-save"
              }, "✓"),
              _createElementVNode("button", {
                type: "button",
                onClick: _cache[29] || (_cache[29] = (...args) => (_ctx.cancelCreateProject && _ctx.cancelCreateProject(...args))),
                class: "btn-inline-cancel ui-icon-button",
                "aria-label": "Отменить"
              }, [
                _createVNode(_unref(UiIcon), { name: "close" })
              ])
            ]))
          : _createCommentVNode("v-if", true),
      _createCommentVNode(" КАТЕГОРИЯ "),
      (!_ctx.isCreatingCategory)
        ? (_openBlock(), _createElementBlock("div", {
            key: 10,
            class: _normalizeClass(["input-spacing", { 'is-disabled': _ctx.isReadOnly }])
          }, [
            _createVNode(_unref(BaseSelect), {
              "hide-selected-label": "",
              modelValue: _unref(selectedCategoryIds),
              "onUpdate:modelValue": _cache[30] || (_cache[30] = $event => (_isRef(selectedCategoryIds) ? (selectedCategoryIds).value = $event : selectedCategoryIds = $event)),
              multiple: true,
              "close-on-select": "",
              options: _unref(categoryOptions),
              placeholder: "Категория",
              label: "Категория",
              onChange: _ctx.handleCategoryChange,
              disabled: _ctx.isReadOnly
            }, null, 8 /* PROPS */, ["modelValue", "options", "onChange", "disabled"])
          ], 2 /* CLASS */))
        : (_openBlock(), _createElementBlock("div", _hoisted_21, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              "onUpdate:modelValue": _cache[31] || (_cache[31] = $event => ((_ctx.newCategoryName) = $event)),
              placeholder: "Название категории",
              ref: "newCategoryInput",
              onKeyup: [
                _cache[32] || (_cache[32] = _withKeys((...args) => (_ctx.saveNewCategory && _ctx.saveNewCategory(...args)), ["enter"])),
                _cache[33] || (_cache[33] = _withKeys((...args) => (_ctx.cancelCreateCategory && _ctx.cancelCreateCategory(...args)), ["esc"]))
              ],
              onBlur: _cache[34] || (_cache[34] = (...args) => (_ctx.handleCategoryInputBlur && _ctx.handleCategoryInputBlur(...args))),
              onFocus: _cache[35] || (_cache[35] = (...args) => (_ctx.handleCategoryInputFocus && _ctx.handleCategoryInputFocus(...args)))
            }, null, 544 /* NEED_HYDRATION, NEED_PATCH */), [
              [_vModelText, _ctx.newCategoryName]
            ]),
            _createElementVNode("button", {
              onClick: _cache[36] || (_cache[36] = (...args) => (_ctx.saveNewCategory && _ctx.saveNewCategory(...args))),
              class: "btn-inline-save"
            }, "✓"),
            _createElementVNode("button", {
              type: "button",
              onClick: _cache[37] || (_cache[37] = (...args) => (_ctx.cancelCreateCategory && _ctx.cancelCreateCategory(...args))),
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
        "onUpdate:modelValue": _cache[38] || (_cache[38] = $event => ((_ctx.comment) = $event)),
        class: "operation-comment",
        placeholder: "Комментарий",
        "aria-label": "Комментарий к расходу",
        maxlength: "10000",
        rows: "1",
        disabled: _ctx.isReadOnly
      }, null, 8 /* PROPS */, _hoisted_24), [
        [_vModelText, _ctx.comment]
      ]),
      _cache[54] || (_cache[54] = _createElementVNode("textarea", {
        class: "operation-comment",
        placeholder: "Описание",
        rows: "2"
      }, null, -1 /* CACHED */)),
      _createCommentVNode(" ДАТА + ИНДИКАТОР "),
      _createElementVNode("div", _hoisted_25, [
        _createElementVNode("div", _hoisted_26, [
          _createElementVNode("div", _hoisted_27, [
            _createElementVNode("span", _hoisted_28, _toDisplayString(_unref(toDisplayDate)(_unref(editableDate))), 1 /* TEXT */),
            _createCommentVNode(" 🟢 Индикатор ПЛАН/ФАКТ "),
            _createElementVNode("span", {
              class: _normalizeClass(["date-badge", _unref(isFutureDate) ? 'plan-badge' : 'fact-badge'])
            }, _toDisplayString(_unref(isFutureDate) ? 'ПЛАН' : 'ФАКТ'), 3 /* TEXT, CLASS */),
            _withDirectives(_createElementVNode("input", {
              type: "date",
              "aria-label": "Дата операции",
              "onUpdate:modelValue": _cache[39] || (_cache[39] = $event => (_isRef(editableDate) ? (editableDate).value = $event : editableDate = $event)),
              class: "real-input date-overlay",
              min: _ctx.effectiveMinAllowedDate ? _ctx.toInputDate(_ctx.effectiveMinAllowedDate) : null,
              max: _ctx.effectiveMaxAllowedDate ? _ctx.toInputDate(_ctx.effectiveMaxAllowedDate) : null,
              disabled: _ctx.isReadOnly || _ctx.isOffsetEditLocked
            }, null, 8 /* PROPS */, _hoisted_29), [
              [_vModelText, _unref(editableDate)]
            ]),
            _cache[51] || (_cache[51] = _createStaticVNode("<svg class=\"calendar-icon-svg\" viewBox=\"0 0 24 24\" data-v-ixexpensepopup><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\" data-v-ixexpensepopup></rect><line x1=\"16\" y1=\"2\" x2=\"16\" y2=\"6\" data-v-ixexpensepopup></line><line x1=\"8\" y1=\"2\" x2=\"8\" y2=\"6\" data-v-ixexpensepopup></line><line x1=\"3\" y1=\"10\" x2=\"21\" y2=\"10\" data-v-ixexpensepopup></line></svg>", 1))
          ])
        ])
      ]),
      (_ctx.errorMessage)
        ? (_openBlock(), _createElementBlock("p", _hoisted_30, _toDisplayString(_ctx.errorMessage), 1 /* TEXT */))
        : _createCommentVNode("v-if", true),
      _createCommentVNode(" НИЖНЯЯ ПАНЕЛЬ ДЕЙСТВИЙ "),
      _createElementVNode("div", _hoisted_31, [
        (_unref(canEdit))
          ? (_openBlock(), _createElementBlock("button", {
              key: 0,
              class: "btn-submit btn-expense save-wide",
              onClick: _cache[40] || (_cache[40] = $event => (_ctx.handleSave())),
              disabled: _ctx.isSaving || _ctx.isInlineSaving
            }, _toDisplayString(_unref(buttonText)), 9 /* TEXT, PROPS */, _hoisted_32))
          : (_openBlock(), _createElementBlock("div", _hoisted_33, _toDisplayString(_unref(mainStore).chatFinance ? 'Режим просмотра' : `Режим просмотра (${_unref(mainStore).workspaceRole})`), 1 /* TEXT */)),
        (_unref(props).operationToEdit && !_ctx.isCloneMode && !_unref(props).submitOperation)
          ? (_openBlock(), _createElementBlock("div", _hoisted_34, [
              (_unref(canEdit))
                ? (_openBlock(), _createElementBlock("button", {
                    key: 0,
                    class: "icon-btn copy-btn",
                    title: "Копировать",
                    onClick: _cache[41] || (_cache[41] = (...args) => (_ctx.handleCopyClick && _ctx.handleCopyClick(...args))),
                    disabled: _ctx.isSaving
                  }, [...(_cache[52] || (_cache[52] = [
                    _createElementVNode("svg", {
                      class: "icon",
                      viewBox: "0 0 24 24"
                    }, [
                      _createElementVNode("path", { d: "M16 1H4a2 2 0 0 0-2 2v12h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 17H8V7h11v15Z" })
                    ], -1 /* CACHED */)
                  ]))], 8 /* PROPS */, _hoisted_35))
                : _createCommentVNode("v-if", true),
              (_unref(canDelete))
                ? (_openBlock(), _createElementBlock("button", {
                    key: 1,
                    class: "icon-btn delete-btn",
                    title: "Удалить",
                    onClick: _cache[42] || (_cache[42] = (...args) => (_ctx.handleDeleteClick && _ctx.handleDeleteClick(...args))),
                    disabled: _ctx.isSaving
                  }, [...(_cache[53] || (_cache[53] = [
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
                  ]))], 8 /* PROPS */, _hoisted_36))
                : _createCommentVNode("v-if", true)
            ]))
          : _createCommentVNode("v-if", true)
      ])
    ]),
    _createCommentVNode(" Removed: Cash choice and special cash info modals "),
    (_ctx.isDeleteConfirmVisible)
      ? (_openBlock(), _createBlock(_component_ConfirmationPopup, {
          key: 0,
          title: "Подтвердите удаление",
          message: _unref(props).operationToEdit?.purchaseGroupId ? 'Удалить связанный расход и доход?' : 'Вы уверены?',
          onClose: _cache[43] || (_cache[43] = $event => (_ctx.isDeleteConfirmVisible = false)),
          onConfirm: _ctx.onDeleteConfirmed
        }, null, 8 /* PROPS */, ["message", "onConfirm"]))
      : _createCommentVNode("v-if", true),
    (_ctx.showInfoModal)
      ? (_openBlock(), _createBlock(_component_InfoModal, {
          key: 1,
          title: _ctx.infoModalTitle,
          message: _ctx.infoModalMessage,
          onClose: _cache[44] || (_cache[44] = $event => (_ctx.showInfoModal = false))
        }, null, 8 /* PROPS */, ["title", "message"]))
      : _createCommentVNode("v-if", true),
    (_ctx.isCreditWarningVisible)
      ? (_openBlock(), _createElementBlock("div", {
          key: 2,
          class: "inner-overlay",
          onClick: _cache[47] || (_cache[47] = _withModifiers($event => (_ctx.isCreditWarningVisible = false), ["self"]))
        }, [
          _createElementVNode("div", _hoisted_37, [
            _cache[55] || (_cache[55] = _createElementVNode("h4", null, "Кредит не найден", -1 /* CACHED */)),
            _createElementVNode("p", _hoisted_38, _toDisplayString(_ctx.creditWarningMessage), 1 /* TEXT */),
            _createElementVNode("div", _hoisted_39, [
              _createElementVNode("button", {
                class: "btn-warning-create",
                onClick: _cache[45] || (_cache[45] = (...args) => (_ctx.launchCreditWizard && _ctx.launchCreditWizard(...args)))
              }, "Внести действующий кредит в систему"),
              _createElementVNode("button", {
                class: "btn-warning-continue",
                onClick: _cache[46] || (_cache[46] = (...args) => (_ctx.confirmCreditWarning && _ctx.confirmCreditWarning(...args)))
              }, "Все равно оплатить")
            ])
          ])
        ]))
      : _createCommentVNode("v-if", true),
    (_ctx.isLocalWizardVisible)
      ? (_openBlock(), _createBlock(_component_CreditWizardPopup, {
          key: 3,
          onClose: _cache[48] || (_cache[48] = $event => (_ctx.isLocalWizardVisible = false)),
          onSave: _ctx.handleLocalWizardSave
        }, null, 8 /* PROPS */, ["onSave"]))
      : _createCommentVNode("v-if", true)
  ], 2 /* CLASS */))
}
}

}
component.__scopeId="data-v-ixexpensepopup";export default component;
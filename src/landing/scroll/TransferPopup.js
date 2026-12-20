import { unref as _unref, toDisplayString as _toDisplayString, createElementVNode as _createElementVNode, createVNode as _createVNode, normalizeClass as _normalizeClass, renderSlot as _renderSlot, createCommentVNode as _createCommentVNode, isRef as _isRef, vModelText as _vModelText, withDirectives as _withDirectives, openBlock as _openBlock, createElementBlock as _createElementBlock, withCtx as _withCtx, createSlots as _createSlots, createBlock as _createBlock, withKeys as _withKeys, renderList as _renderList, Fragment as _Fragment, withModifiers as _withModifiers, resolveComponent as _resolveComponent, createStaticVNode as _createStaticVNode } from "vue"

const _hoisted_1 = { class: "popup-content financial-operation-popup theme-transfer" }
const _hoisted_2 = { class: "operation-heading" }
const _hoisted_3 = {
  class: "transfer-modes",
  role: "group",
  "aria-label": "Вид операции"
}
const _hoisted_4 = ["aria-pressed", "disabled"]
const _hoisted_5 = ["aria-pressed", "disabled"]
const _hoisted_6 = { class: "input-inner-content" }
const _hoisted_7 = ["placeholder", "disabled"]
const _hoisted_8 = {
  key: 0,
  class: "validation-error"
}
const _hoisted_9 = { class: "dual-action-row" }
const _hoisted_10 = {
  key: 2,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_11 = ["placeholder"]
const _hoisted_12 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_13 = ["onMousedown"]
const _hoisted_14 = { class: "dual-action-row" }
const _hoisted_15 = {
  key: 1,
  class: "inline-create-form input-spacing relative"
}
const _hoisted_16 = ["placeholder"]
const _hoisted_17 = {
  key: 0,
  class: "bank-suggestions-list"
}
const _hoisted_18 = ["onMousedown"]
const _hoisted_19 = {
  class: "input-spacing",
  "data-testid": "transfer-project-field"
}
const _hoisted_20 = {
  class: "input-spacing",
  "data-testid": "transfer-category-field"
}
const _hoisted_21 = {
  key: 4,
  class: "input-spacing"
}
const _hoisted_22 = ["disabled"]
const _hoisted_23 = { class: "custom-input-box input-spacing has-value date-box" }
const _hoisted_24 = { class: "input-inner-content" }
const _hoisted_25 = { class: "date-display-row" }
const _hoisted_26 = { class: "date-value-text" }
const _hoisted_27 = ["min", "max", "disabled"]
const _hoisted_28 = { class: "popup-actions-row" }
const _hoisted_29 = ["disabled"]
const _hoisted_30 = {
  key: 1,
  class: "read-only-info"
}
const _hoisted_31 = {
  key: 2,
  class: "icon-actions"
}
const _hoisted_32 = ["disabled"]
const _hoisted_33 = ["disabled"]

import UiIcon from './UiIcon.js'
import BaseSelect from './BaseSelect.js'
import {computed} from 'vue'

const component = {
  __name: 'TransferPopup',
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

  return (_openBlock(), _createElementBlock(_Fragment, null, [
    _createElementVNode("div", {
      class: _normalizeClass(["popup-overlay", { 'keyboard-navigation': _ctx.keyboardNavigation }]),
      onClick: _cache[32] || (_cache[32] = _withModifiers((...args) => (_ctx.closePopup && _ctx.closePopup(...args)), ["self"]))
    }, [
      _createElementVNode("div", _hoisted_1, [
        _createElementVNode("div", _hoisted_2, [
          _createElementVNode("h3", null, _toDisplayString(_unref(title)), 1 /* TEXT */),
          _createElementVNode("div", _hoisted_3, [
            _createElementVNode("button", {
              type: "button",
              "aria-label": "Между кошельками",
              title: "Между кошельками",
              "aria-pressed": !_ctx.isWithdrawal,
              class: _normalizeClass({ active: !_ctx.isWithdrawal }),
              onClick: _cache[0] || (_cache[0] = $event => (_ctx.transferMode = 'internal')),
              disabled: _ctx.isReadOnly
            }, [
              _createVNode(_unref(UiIcon), { name: "transfer" })
            ], 10 /* CLASS, PROPS */, _hoisted_4),
            _createElementVNode("button", {
              type: "button",
              "aria-label": "Вывод из системы",
              title: "Вывод из системы",
              "aria-pressed": _ctx.isWithdrawal,
              class: _normalizeClass({ active: _ctx.isWithdrawal }),
              onClick: _cache[1] || (_cache[1] = $event => (_ctx.transferMode = 'withdrawal')),
              disabled: _ctx.isReadOnly
            }, [
              _createVNode(_unref(UiIcon), { name: "logout" })
            ], 10 /* CLASS, PROPS */, _hoisted_5)
          ]),
          _renderSlot(_ctx.$slots, "header-actions", {}, () => [
            _createElementVNode("button", {
              type: "button",
              class: "operation-close",
              "aria-label": "Закрыть операцию",
              title: "Закрыть",
              onClick: _cache[2] || (_cache[2] = (...args) => (_ctx.closePopup && _ctx.closePopup(...args)))
            }, [
              _createVNode(_unref(UiIcon), { name: "close" })
            ])
          ])
        ]),
        _renderSlot(_ctx.$slots, "operation-meta"),
        _createCommentVNode(" СУММА + ВАЛИДАЦИЯ "),
        _createElementVNode("div", {
          class: _normalizeClass(["custom-input-box input-spacing", { 'has-value': !!_unref(amount), 'is-invalid': _ctx.validationResult && !_ctx.validationResult.isValid }])
        }, [
          _createElementVNode("div", _hoisted_6, [
            _withDirectives(_createElementVNode("input", {
              type: "text",
              inputmode: "decimal",
              "onUpdate:modelValue": _cache[3] || (_cache[3] = $event => (_isRef(amount) ? (amount).value = $event : amount = $event)),
              placeholder: _unref(amount) ? '' : 'Сумма, ₸',
              "aria-label": "Сумма, ₸",
              ref: "amountInput",
              class: "real-input",
              onInput: _cache[4] || (_cache[4] = (...args) => (_ctx.onAmountInput && _ctx.onAmountInput(...args))),
              autocomplete: "off",
              disabled: _ctx.isReadOnly
            }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_7), [
              [_vModelText, _unref(amount)]
            ])
          ])
        ], 2 /* CLASS */),
        _createCommentVNode(" 🟢 Блок ошибки валидации "),
        (_ctx.validationResult && !_ctx.validationResult.isValid)
          ? (_openBlock(), _createElementBlock("div", _hoisted_8, _toDisplayString(_ctx.validationResult.message), 1 /* TEXT */))
          : _createCommentVNode("v-if", true),
        _createCommentVNode(" СЧЕТ ОТПРАВИТЕЛЯ (с динамическим балансом) "),
        (!_ctx.isCreatingFromAccount)
          ? (_openBlock(), _createBlock(_unref(BaseSelect), {
              key: 1,
              "hide-selected-label": "",
              searchable: "",
              "mobile-search-focus": false,
              modelValue: _unref(fromAccountId),
              "onUpdate:modelValue": _cache[7] || (_cache[7] = $event => (_isRef(fromAccountId) ? (fromAccountId).value = $event : fromAccountId = $event)),
              options: _unref(fromAccountOptions),
              placeholder: "Из кошелька",
              label: "Из кошелька",
              class: "input-spacing",
              onChange: _ctx.handleFromAccountChange,
              disabled: _ctx.isReadOnly
            }, _createSlots({ _: 2 /* DYNAMIC */ }, [
              (_unref(canEdit) && !_unref(mainStore).chatFinance)
                ? {
                    name: "action-item",
                    fn: _withCtx(() => [
                      _createElementVNode("div", _hoisted_9, [
                        _createElementVNode("button", {
                          onClick: _cache[5] || (_cache[5] = (...args) => (_ctx.showFromAccountInput && _ctx.showFromAccountInput(...args))),
                          class: "btn-dual-action left"
                        }, "Создать кошелёк"),
                        _createElementVNode("button", {
                          onClick: _cache[6] || (_cache[6] = $event => (_ctx.openCashChoice('from'))),
                          class: "btn-dual-action right"
                        }, " Наличный кошелёк")
                      ])
                    ]),
                    key: "0"
                  }
                : undefined
            ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options", "onChange", "disabled"]))
          : (_openBlock(), _createElementBlock("div", _hoisted_10, [
              _withDirectives(_createElementVNode("input", {
                type: "text",
                "onUpdate:modelValue": _cache[8] || (_cache[8] = $event => ((_ctx.newFromAccountName) = $event)),
                placeholder: _ctx.accountCreationPlaceholder,
                ref: "newFromAccountInput",
                onKeyup: [
                  _cache[9] || (_cache[9] = _withKeys((...args) => (_ctx.saveNewFromAccount && _ctx.saveNewFromAccount(...args)), ["enter"])),
                  _cache[10] || (_cache[10] = _withKeys((...args) => (_ctx.cancelCreateFromAccount && _ctx.cancelCreateFromAccount(...args)), ["esc"]))
                ],
                onBlur: _cache[11] || (_cache[11] = (...args) => (_ctx.handleFromAccountBlur && _ctx.handleFromAccountBlur(...args))),
                onFocus: _cache[12] || (_cache[12] = (...args) => (_ctx.handleFromAccountFocus && _ctx.handleFromAccountFocus(...args))),
                autocomplete: "off"
              }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_11), [
                [_vModelText, _ctx.newFromAccountName]
              ]),
              _createElementVNode("button", {
                onClick: _cache[13] || (_cache[13] = (...args) => (_ctx.saveNewFromAccount && _ctx.saveNewFromAccount(...args))),
                class: "btn-inline-save"
              }, "✓"),
              _createElementVNode("button", {
                type: "button",
                onClick: _cache[14] || (_cache[14] = (...args) => (_ctx.cancelCreateFromAccount && _ctx.cancelCreateFromAccount(...args))),
                class: "btn-inline-cancel ui-icon-button",
                "aria-label": "Отменить"
              }, [
                _createVNode(_unref(UiIcon), { name: "close" })
              ]),
              (_ctx.showFromAccountSuggestions && _ctx.fromAccountSuggestionsList.length > 0)
                ? (_openBlock(), _createElementBlock("ul", _hoisted_12, [
                    (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.fromAccountSuggestionsList, (bank, idx) => {
                      return (_openBlock(), _createElementBlock("li", {
                        key: idx,
                        onMousedown: _withModifiers($event => (_ctx.selectFromAccountSuggestion(bank)), ["prevent"])
                      }, _toDisplayString(bank.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_13))
                    }), 128 /* KEYED_FRAGMENT */))
                  ]))
                : _createCommentVNode("v-if", true)
            ])),
        _createCommentVNode(" 🟢 УСЛОВНЫЙ РЕНДЕРИНГ: Отправитель "),
        (!_ctx.isWithdrawal)
          ? (_openBlock(), _createElementBlock(_Fragment, { key: 3 }, [
              _createCommentVNode(" СЧЕТ ПОЛУЧАТЕЛЯ "),
              (!_ctx.isCreatingToAccount)
                ? (_openBlock(), _createBlock(_unref(BaseSelect), {
                    key: 0,
                    "hide-selected-label": "",
                    searchable: "",
                    "mobile-search-focus": false,
                    modelValue: _unref(toAccountId),
                    "onUpdate:modelValue": _cache[17] || (_cache[17] = $event => (_isRef(toAccountId) ? (toAccountId).value = $event : toAccountId = $event)),
                    options: _unref(toAccountOptions),
                    placeholder: "В кошелёк",
                    label: "В кошелёк",
                    class: "input-spacing",
                    onChange: _ctx.handleToAccountChange,
                    disabled: _ctx.isReadOnly
                  }, _createSlots({ _: 2 /* DYNAMIC */ }, [
                    (_unref(canEdit) && !_unref(mainStore).chatFinance)
                      ? {
                          name: "action-item",
                          fn: _withCtx(() => [
                            _createElementVNode("div", _hoisted_14, [
                              _createElementVNode("button", {
                                onClick: _cache[15] || (_cache[15] = (...args) => (_ctx.showToAccountInput && _ctx.showToAccountInput(...args))),
                                class: "btn-dual-action left"
                              }, "Создать кошелёк"),
                              _createElementVNode("button", {
                                onClick: _cache[16] || (_cache[16] = $event => (_ctx.openCashChoice('to'))),
                                class: "btn-dual-action right"
                              }, " Наличный кошелёк")
                            ])
                          ]),
                          key: "0"
                        }
                      : undefined
                  ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "options", "onChange", "disabled"]))
                : (_openBlock(), _createElementBlock("div", _hoisted_15, [
                    _withDirectives(_createElementVNode("input", {
                      type: "text",
                      "onUpdate:modelValue": _cache[18] || (_cache[18] = $event => ((_ctx.newToAccountName) = $event)),
                      placeholder: _ctx.accountCreationPlaceholder,
                      ref: "newToAccountInput",
                      onKeyup: [
                        _cache[19] || (_cache[19] = _withKeys((...args) => (_ctx.saveNewToAccount && _ctx.saveNewToAccount(...args)), ["enter"])),
                        _cache[20] || (_cache[20] = _withKeys((...args) => (_ctx.cancelCreateToAccount && _ctx.cancelCreateToAccount(...args)), ["esc"]))
                      ],
                      onBlur: _cache[21] || (_cache[21] = (...args) => (_ctx.handleToAccountBlur && _ctx.handleToAccountBlur(...args))),
                      onFocus: _cache[22] || (_cache[22] = (...args) => (_ctx.handleToAccountFocus && _ctx.handleToAccountFocus(...args))),
                      autocomplete: "off"
                    }, null, 40 /* PROPS, NEED_HYDRATION */, _hoisted_16), [
                      [_vModelText, _ctx.newToAccountName]
                    ]),
                    _createElementVNode("button", {
                      onClick: _cache[23] || (_cache[23] = (...args) => (_ctx.saveNewToAccount && _ctx.saveNewToAccount(...args))),
                      class: "btn-inline-save"
                    }, "✓"),
                    _createElementVNode("button", {
                      type: "button",
                      onClick: _cache[24] || (_cache[24] = (...args) => (_ctx.cancelCreateToAccount && _ctx.cancelCreateToAccount(...args))),
                      class: "btn-inline-cancel ui-icon-button",
                      "aria-label": "Отменить"
                    }, [
                      _createVNode(_unref(UiIcon), { name: "close" })
                    ]),
                    (_ctx.showToAccountSuggestions && _ctx.toAccountSuggestionsList.length > 0)
                      ? (_openBlock(), _createElementBlock("ul", _hoisted_17, [
                          (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.toAccountSuggestionsList, (bank, idx) => {
                            return (_openBlock(), _createElementBlock("li", {
                              key: idx,
                              onMousedown: _withModifiers($event => (_ctx.selectToAccountSuggestion(bank)), ["prevent"])
                            }, _toDisplayString(bank.name), 41 /* TEXT, PROPS, NEED_HYDRATION */, _hoisted_18))
                          }), 128 /* KEYED_FRAGMENT */))
                        ]))
                      : _createCommentVNode("v-if", true)
                  ])),
              _createCommentVNode(" 🟢 УСЛОВНЫЙ РЕНДЕРИНГ: Получатель "),
              _createElementVNode("div", _hoisted_19, [
                _createVNode(_unref(BaseSelect), {
                  "hide-selected-label": "",
                  modelValue: _unref(selectedProjectId),
                  "onUpdate:modelValue": _cache[25] || (_cache[25] = $event => (_isRef(selectedProjectId) ? (selectedProjectId).value = $event : selectedProjectId = $event)),
                  options: _unref(projectOptions),
                  placeholder: "Проект",
                  label: "Проект",
                  disabled: _ctx.isReadOnly
                }, null, 8 /* PROPS */, ["modelValue", "options", "disabled"])
              ])
            ], 64 /* STABLE_FRAGMENT */))
          : _createCommentVNode("v-if", true),
        _createElementVNode("div", _hoisted_20, [
          _createVNode(_unref(BaseSelect), {
            "hide-selected-label": "",
            "model-value": _unref(categoryId),
            options: _unref(categoryOptions),
            placeholder: "Категория",
            label: "Категория",
            disabled: _ctx.isReadOnly,
            "onUpdate:modelValue": _ctx.changeCategory
          }, null, 8 /* PROPS */, ["model-value", "options", "disabled", "onUpdate:modelValue"])
        ]),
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
        (_ctx.isWithdrawal)
          ? (_openBlock(), _createElementBlock("div", _hoisted_21, [
              _createVNode(_unref(BaseSelect), {
                "hide-selected-label": "",
                searchable: "",
                "allow-custom": "",
                modelValue: _ctx.withdrawalRecipient,
                "onUpdate:modelValue": _cache[26] || (_cache[26] = $event => ((_ctx.withdrawalRecipient) = $event)),
                options: _ctx.recipientOptions.map(name => ({ value: name, label: name })),
                label: "Получатель средств",
                placeholder: "Получатель средств",
                disabled: _ctx.isReadOnly
              }, null, 8 /* PROPS */, ["modelValue", "options", "disabled"])
            ]))
          : _createCommentVNode("v-if", true),
        _withDirectives(_createElementVNode("textarea", {
          "onUpdate:modelValue": _cache[27] || (_cache[27] = $event => ((_ctx.comment) = $event)),
          class: "operation-comment",
          placeholder: "Комментарий",
          "aria-label": "Комментарий к переводу",
          maxlength: "10000",
          rows: "1",
          disabled: _ctx.isReadOnly
        }, null, 8 /* PROPS */, _hoisted_22), [
          [_vModelText, _ctx.comment]
        ]),
        _cache[38] || (_cache[38] = _createElementVNode("textarea", {
          class: "operation-comment",
          placeholder: "Описание",
          rows: "2"
        }, null, -1 /* CACHED */)),
        _createElementVNode("div", _hoisted_23, [
          _createElementVNode("div", _hoisted_24, [
            _createElementVNode("div", _hoisted_25, [
              _createElementVNode("span", _hoisted_26, _toDisplayString(_unref(toDisplayDate)(_unref(editableDate))), 1 /* TEXT */),
              _createCommentVNode(" 🟢 Индикатор ПЛАН/ФАКТ "),
              _createElementVNode("span", {
                class: _normalizeClass(["date-badge", _unref(isFutureDate) ? 'plan-badge' : 'fact-badge'])
              }, _toDisplayString(_unref(isFutureDate) ? 'ПЛАН' : 'ФАКТ'), 3 /* TEXT, CLASS */),
              _withDirectives(_createElementVNode("input", {
                type: "date",
                "aria-label": "Дата операции",
                "onUpdate:modelValue": _cache[28] || (_cache[28] = $event => (_isRef(editableDate) ? (editableDate).value = $event : editableDate = $event)),
                class: "real-input date-overlay",
                min: _ctx.minDateString,
                max: _ctx.maxDateString,
                disabled: _ctx.isReadOnly
              }, null, 8 /* PROPS */, _hoisted_27), [
                [_vModelText, _unref(editableDate)]
              ]),
              _cache[35] || (_cache[35] = _createStaticVNode("<svg class=\"calendar-icon-svg\" viewBox=\"0 0 24 24\" data-v-ixtransferpopup><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\" data-v-ixtransferpopup></rect><line x1=\"16\" y1=\"2\" x2=\"16\" y2=\"6\" data-v-ixtransferpopup></line><line x1=\"8\" y1=\"2\" x2=\"8\" y2=\"6\" data-v-ixtransferpopup></line><line x1=\"3\" y1=\"10\" x2=\"21\" y2=\"10\" data-v-ixtransferpopup></line></svg>", 1))
            ])
          ])
        ]),
        _createElementVNode("div", _hoisted_28, [
          (_unref(canEdit))
            ? (_openBlock(), _createElementBlock("button", {
                key: 0,
                onClick: _cache[29] || (_cache[29] = (...args) => (_ctx.handleSave && _ctx.handleSave(...args))),
                class: _normalizeClass(["btn-submit save-wide", _unref(buttonText) === 'Сохранить' ? 'btn-submit-edit' : 'btn-submit-transfer']),
                disabled: _ctx.isInlineSaving || (_ctx.validationResult && !_ctx.validationResult.isValid)
              }, _toDisplayString(_unref(buttonText)), 11 /* TEXT, CLASS, PROPS */, _hoisted_29))
            : (_openBlock(), _createElementBlock("div", _hoisted_30, _toDisplayString(_unref(mainStore).chatFinance ? 'Режим просмотра' : `Режим просмотра (${_unref(mainStore).workspaceRole})`), 1 /* TEXT */)),
          (_unref(props).transferToEdit && !_ctx.isCloneMode && !_unref(props).submitOperation)
            ? (_openBlock(), _createElementBlock("div", _hoisted_31, [
                (_unref(canEdit))
                  ? (_openBlock(), _createElementBlock("button", {
                      key: 0,
                      class: "icon-btn copy-btn",
                      title: "Копировать",
                      onClick: _cache[30] || (_cache[30] = (...args) => (_ctx.handleCopyClick && _ctx.handleCopyClick(...args))),
                      disabled: _ctx.isInlineSaving
                    }, [...(_cache[36] || (_cache[36] = [
                      _createElementVNode("svg", {
                        class: "icon",
                        viewBox: "0 0 24 24"
                      }, [
                        _createElementVNode("path", { d: "M16 1H4a2 2 0 0 0-2 2v12h2V3h12V1Zm3 4H8a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 17H8V7h11v15Z" })
                      ], -1 /* CACHED */)
                    ]))], 8 /* PROPS */, _hoisted_32))
                  : _createCommentVNode("v-if", true),
                (_unref(canDelete))
                  ? (_openBlock(), _createElementBlock("button", {
                      key: 1,
                      class: "icon-btn delete-btn",
                      title: "Удалить",
                      onClick: _cache[31] || (_cache[31] = (...args) => (_ctx.handleDeleteClick && _ctx.handleDeleteClick(...args))),
                      disabled: _ctx.isInlineSaving
                    }, [...(_cache[37] || (_cache[37] = [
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
                    ]))], 8 /* PROPS */, _hoisted_33))
                  : _createCommentVNode("v-if", true)
              ]))
            : _createCommentVNode("v-if", true)
        ])
      ]),
      _createCommentVNode(" Removed: Cash choice and special cash info modals ")
    ], 2 /* CLASS */),
    (_ctx.showInfoModal)
      ? (_openBlock(), _createBlock(_component_InfoModal, {
          key: 0,
          title: _ctx.infoModalTitle,
          message: _ctx.infoModalMessage,
          onClose: _cache[33] || (_cache[33] = $event => (_ctx.showInfoModal = false))
        }, null, 8 /* PROPS */, ["title", "message"]))
      : _createCommentVNode("v-if", true),
    (_ctx.isDeleteConfirmVisible)
      ? (_openBlock(), _createBlock(_component_ConfirmationPopup, {
          key: 1,
          title: "Подтвердите удаление",
          message: "Вы уверены, что хотите удалить этот перевод?",
          onClose: _cache[34] || (_cache[34] = $event => (_ctx.isDeleteConfirmVisible = false)),
          onConfirm: _ctx.onDeleteConfirmed
        }, null, 8 /* PROPS */, ["onConfirm"]))
      : _createCommentVNode("v-if", true)
  ], 64 /* STABLE_FRAGMENT */))
}
}

}
component.__scopeId="data-v-ixtransferpopup";export default component;
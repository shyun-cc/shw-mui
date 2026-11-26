import { addUnit } from '../common/unit'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  relations: { '../form/index': { type: 'ancestor' } },
  properties: {
    hint: String, hideHintOnError: Boolean, useHintSlot: Boolean,
    label: { type: String, value: '' },
    prop: { type: String, value: '' },
    required: { type: null, value: null },
    labelWidth: { type: null, value: '' },
    labelPosition: { type: String, value: '' },
    errorMessage: { type: String, value: '' },
    border: { type: Boolean, value: true },
    useLabelSlot: { type: Boolean, value: false },
    controlCard: { type: Boolean, value: false },
    requiredPosition: { type: String, value: '' },
  },
  data: { formPosition: 'top', formWidth: '' as number | string, colon: false, formRequiredPosition: '', requiredPos: 'after', ruleRequired: false, formError: '', position: 'top', labelStyle: '', isRequired: false, error: '' },
  observers: {
    'label, required, labelWidth, labelPosition, errorMessage, requiredPosition'() { this.compute() },
  },
  lifetimes: { attached() { this.compute() } },
  methods: {
    applyForm(v: { labelPosition: string; labelWidth: number | string; colon: boolean; requiredPosition: string; ruleRequired: boolean; formError: string }) {
      this.setData({ formPosition: v.labelPosition, formWidth: v.labelWidth, colon: v.colon, formRequiredPosition: v.requiredPosition, ruleRequired: v.ruleRequired, formError: v.formError })
      this.compute()
    },
    compute() {
      const d = this.data
      const position = d.labelPosition || d.formPosition || 'top'
      const width = addUnit(d.labelWidth || d.formWidth)
      this.setData({
        position,
        labelStyle: position === 'left' && width ? `width:${width}` : '',
        isRequired: d.required === null || d.required === undefined ? d.ruleRequired : !!d.required,
        error: d.errorMessage || d.formError,
        // 必填号位置：FormItem > Form > 自动（标签在上为文字后，标签在左为文字前）
        requiredPos: d.requiredPosition || d.formRequiredPosition || (position === 'top' ? 'after' : 'before'),
      })
    },
  },
})

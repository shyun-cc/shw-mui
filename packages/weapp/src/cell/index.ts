import { addUnit } from '../common/unit'
import { showToast } from '../feedback/api'
Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: { name: { type: null, value: '' },
    title: String, value: String, label: String, icon: String, isLink: Boolean, copyable: Boolean,
    border: { type: Boolean, value: true }, titleWidth: { type: null, value: '' }, customStyle: String,
    useTitleSlot: Boolean, useValueSlot: Boolean, useIconSlot: Boolean, useRightIconSlot: Boolean,
  },
  data: { titleStyle: '' },
  observers: { titleWidth(v: string | number) { this.setData({ titleStyle: v === '' ? '' : 'width:' + addUnit(v) }) } },
  methods: {
    click() { this.triggerEvent('click', { name: this.properties.name }) },
    copy() {
      wx.setClipboardData({ data: this.properties.value, success: () => { showToast({ title: '已复制' }); this.triggerEvent('copy', this.properties.value) }, fail: (error) => { showToast({ title: '复制失败' }); this.triggerEvent('copy-error', error) } })
    },
  },
})

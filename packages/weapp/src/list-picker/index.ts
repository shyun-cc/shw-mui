import { filterItems } from '../core/index'

type Id = number | string
type Item = Record<string, unknown> & { id: Id }
type Group = { title: string; options: Item[] }
const ALL = '__shw_all__'

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    groups: { type: Array, value: [] }, confirmOnSelect: Boolean,
    value: { type: null, value: null },
    options: { type: Array, value: [] },
    title: { type: String, value: '请选择' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择' },
    labelKey: { type: String, value: 'name' },
    subLabelKey: { type: String, value: '' },
    searchable: { type: Boolean, value: true },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    showAllOption: { type: Boolean, value: false },
    allLabel: { type: String, value: '全部' },
    allValue: { type: null, value: '' },
    emptyText: { type: String, value: '' },
    noMatchText: { type: String, value: '' },
    showCancel: { type: Boolean, value: true },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确定' },
    safeAreaInsetBottom: { type: Boolean, value: false },
    zIndex: { type: Number, value: 100 },
    portalStyle: { type: String, value: '' },
  },
  data: { groupList: [] as (Group & {key:number})[], allCount: 0, show: false, keyword: '', draft: null as Id | null, list: [] as Item[], display: '', isAll: false, ALL },
  observers: {
    'value, options, groups, labelKey, showAllOption, allValue, allLabel'() {
      this.refreshDisplay()
    },
    'keyword, options, groups, labelKey, subLabelKey'() { this.refreshList() },
  },
  lifetimes: {
    attached() {
      this.refreshDisplay()
      this.refreshList()
    },
  },
  methods: {
    allOptions(): Item[] { const groups = this.properties.groups as Group[]; return groups.length ? groups.flatMap(group => group.options) : this.properties.options as Item[] },
    refreshList() {
      const p = this.properties, source = (p.groups.length ? p.groups : [{ title: '', options: p.options }]) as Group[]
      const groupList = source.map((group, key) => ({ key, title: group.title, options: filterItems(group.options, this.data.keyword, p.labelKey, p.subLabelKey) })).filter(group => group.options.length)
      this.setData({ groupList, list: groupList.flatMap(group => group.options), allCount: this.allOptions().length })
    },
    refreshDisplay() {
      const p = this.properties
      const isAll = p.showAllOption && p.value === p.allValue
      const sel = this.allOptions().find((o) => o.id === p.value)
      this.setData({ isAll, display: isAll ? p.allLabel : sel ? String(sel[p.labelKey] ?? '') : '' })
    },
    open() {
      if (this.properties.disabled) return
      this.setData({ show: true, keyword: '', draft: this.data.isAll ? ALL : (this.properties.value as Id | null) })
    },
    pick(e: WechatMiniprogram.TouchEvent) {
      if (this.properties.disabled) return
      this.setData({ draft: e.currentTarget.dataset.id })
      if (this.properties.confirmOnSelect) this.confirm()
    },
    onKeyword(e: WechatMiniprogram.CustomEvent) {
      this.setData({ keyword: String(e.detail) })
    },
    onPopupClose() {
      this.setData({ show: false })
    },
    cancel() {
      this.setData({ show: false })
      this.triggerEvent('cancel')
    },
    confirm() {
      if (this.properties.disabled) return
      const { draft } = this.data
      const p = this.properties
      if (draft === null || draft === undefined) return
      this.setData({ show: false })
      if (draft === ALL) {
        this.setData({ value: p.allValue })
        this.triggerEvent('change', null)
      } else {
        this.setData({ value: draft })
        this.triggerEvent('change', this.allOptions().find((o) => o.id === draft) ?? null)
      }
    },
    clear() {
      this.setData({ value: null })
      this.triggerEvent('change', null)
    },
  },
})

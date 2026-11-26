import {
  createMultiPickerTree, flattenMultiPickerEntries, normalizeMultiPickerValues,
  filterMultiPickerEntries, getMultiPickerState, toggleMultiPickerValues, getMultiPickerResult,
} from '../core/index'
import type { MultiPickerEntry, MultiPickerOption } from '../core/index'

type Id = string | number
type Row = MultiPickerEntry & { state: string; blocked: boolean; branch: boolean; pathText: string }

/** Native WeChat presentation shared by the two native components only. */
export function registerMultiPicker(tree: boolean) {
  Component({
    options: { virtualHost: true, styleIsolation: 'apply-shared' },
    externalClasses: ['custom-class'],
    properties: {
      value: { type: Array, value: [] }, options: { type: Array, value: [] },
      labelKey: { type: String, value: 'name' }, subLabelKey: { type: String, value: '' },
      title: { type: String, value: '请选择' }, label: String, labelInline: Boolean,
      placeholder: { type: String, value: '请选择' }, displayMode: { type: String, value: 'count' },
      searchable: { type: Boolean, value: true }, disabled: Boolean, loading: Boolean,
      showSelectAll: { type: Boolean, value: true },
      emptyText: { type: String, value: '暂无数据' }, noMatchText: { type: String, value: '无匹配结果' },
      showCancel: { type: Boolean, value: true }, cancelText: { type: String, value: '取消' },
      confirmText: { type: String, value: '确定' }, safeAreaInsetBottom: Boolean,
      zIndex: { type: Number, value: 100 }, portalStyle: String,
    },
    data: {
      tree, show: false, reviewing: false, keyword: '', reviewKeyword: '',
      entries: [] as MultiPickerEntry[], displayEntries: [] as MultiPickerEntry[],
      draft: [] as Id[], pathIds: [] as Id[], crumbs: [] as MultiPickerEntry[],
      rows: [] as Row[], selectedCount: 0, scopeSelectedCount: 0, scopeIds: [] as Id[], scopeState: 'none',
      scrollTop: 0, listScrollTop: 0, reviewScrollTop: 0, emptyMessage: '',
      tagTouchX: 0, tagTouchY: 0, tagMoved: false,
    },
    observers: {
      'value, options, labelKey, subLabelKey'() { this.refreshSource() },
    },
    lifetimes: { attached() { this.refreshSource() } },
    methods: {
      refreshSource() {
        const p = this.properties
        const entries = createMultiPickerTree(p.options as MultiPickerOption[], { tree, labelKey: p.labelKey, subLabelKey: p.subLabelKey })
        const values = normalizeMultiPickerValues(p.value as Id[], entries)
        const flat = flattenMultiPickerEntries(entries)
        const displayEntries = values.map(id => flat.find(item => item.id === id)!).filter(Boolean)
        this.setData({ entries, displayEntries, draft: normalizeMultiPickerValues(this.data.draft, entries) })
        this.refreshRows()
      },
      refreshRows() {
        const d = this.data
        const flat = flattenMultiPickerEntries(d.entries)
        const leaves = flat.filter(item => !item.branch)
        const selected = leaves.filter(item => d.draft.includes(item.id))
        const keyword = d.reviewing ? d.reviewKeyword : d.keyword
        const crumbs: MultiPickerEntry[] = []
        let level = d.entries
        for (const id of d.pathIds) {
          const entry = level.find(item => item.id === id)
          if (!entry || !entry.branch) break
          crumbs.push(entry)
          level = entry.children
        }
        const source = d.reviewing ? selected : tree && keyword.trim() ? leaves : level
        const filtered = filterMultiPickerEntries(source, keyword)
        const rows = filtered.map(item => ({ ...item,
          state: getMultiPickerState(item.disabled && !item.branch ? [item.id] : item.leafIds, d.draft),
          blocked: item.disabled || !item.leafIds.length,
          branch: !!item.branch, pathText: item.path.join(' / '),
        }))
        const scopeIds = [...new Set(filtered.flatMap(item => item.leafIds))]
        this.setData({ rows, crumbs, scopeIds, scopeState: getMultiPickerState(scopeIds, d.draft), scopeSelectedCount: scopeIds.filter(id => d.draft.includes(id)).length, selectedCount: selected.length,
          emptyMessage: keyword.trim() && source.length ? this.properties.noMatchText : d.reviewing ? '暂无已选项' : this.properties.emptyText })
      },
      updateList(patch: Record<string, unknown>, scrollTop = 0) {
        // Sync the native offset only when issuing a scroll command. Sending every
        // scroll event back through scroll-top interrupts native momentum scrolling.
        const current = this.data.reviewing ? this.data.reviewScrollTop : this.data.listScrollTop
        this.setData({ ...patch, scrollTop: current }, () => this.setData({ scrollTop }))
        this.refreshRows()
      },
      open() {
        if (this.properties.disabled) return
        this.updateList({ show: true, reviewing: false, keyword: '', reviewKeyword: '', pathIds: [],
          draft: normalizeMultiPickerValues(this.properties.value as Id[], this.data.entries), listScrollTop: 0, reviewScrollTop: 0 })
      },
      close() {
        this.setData({ show: false, reviewing: false, keyword: '', reviewKeyword: '', pathIds: [], draft: [], scrollTop: 0, listScrollTop: 0, reviewScrollTop: 0 })
      },
      cancel() {
        if (!this.data.show) return
        this.close()
        this.triggerEvent('cancel')
      },
      onPopupClose() { if (this.data.show) this.cancel() },
      confirm() {
        if (this.properties.disabled || this.properties.loading || !this.data.show) return
        const result = getMultiPickerResult(this.data.draft, this.data.entries)
        this.close()
        this.triggerEvent('change', result)
      },
      toggle(e: WechatMiniprogram.TouchEvent) {
        if (this.properties.disabled || this.properties.loading) return
        const row = this.data.rows[Number(e.currentTarget.dataset.index)]
        if (!row || row.blocked || this.data.reviewing) return
        this.setData({ draft: toggleMultiPickerValues(this.data.draft, row.leafIds) })
        this.refreshRows()
      },
      toggleAll() {
        if (this.properties.disabled || this.properties.loading || !this.data.scopeIds.length) return
        this.setData({ draft: toggleMultiPickerValues(this.data.draft, this.data.scopeIds) })
        this.refreshRows()
      },
      navigate(e: WechatMiniprogram.TouchEvent) {
        if (this.properties.loading) return
        const row = this.data.rows[Number(e.currentTarget.dataset.index)]
        if (!row?.branch) return
        this.updateList({ pathIds: row.pathIds, listScrollTop: 0 })
      },
      breadcrumb(e: WechatMiniprogram.TouchEvent) {
        this.updateList({ pathIds: this.data.pathIds.slice(0, Number(e.currentTarget.dataset.depth)), listScrollTop: 0 })
      },
      onKeyword(e: WechatMiniprogram.CustomEvent) {
        const keyword = String(e.detail ?? '')
        this.updateList(this.data.reviewing ? { reviewKeyword: keyword, reviewScrollTop: 0 } : { keyword, listScrollTop: 0 })
      },
      review() {
        this.updateList({ reviewing: true, reviewKeyword: '', reviewScrollTop: 0 })
      },
      back() {
        this.updateList({ reviewing: false }, this.data.listScrollTop)
      },
      remove(e: WechatMiniprogram.TouchEvent) {
        if (this.properties.disabled || this.properties.loading) return
        const row = this.data.rows[Number(e.currentTarget.dataset.index)]
        if (!row || row.disabled) return
        this.setData({ draft: this.data.draft.filter(id => id !== row.id) })
        this.refreshRows()
      },
      onScroll(e: WechatMiniprogram.CustomEvent) {
        // Positions are bookkeeping only: keep them in the logic layer, off the render bridge.
        if (this.data.reviewing) this.data.reviewScrollTop = e.detail.scrollTop
        else this.data.listScrollTop = e.detail.scrollTop
      },
      tagStart(e: WechatMiniprogram.TouchEvent) {
        const touch = e.touches[0]
        if (touch) this.setData({ tagTouchX: touch.clientX, tagTouchY: touch.clientY, tagMoved: false })
      },
      tagMove(e: WechatMiniprogram.TouchEvent) {
        const touch = e.touches[0]
        if (touch && (Math.abs(touch.clientX - this.data.tagTouchX) > 6 || Math.abs(touch.clientY - this.data.tagTouchY) > 6)) this.setData({ tagMoved: true })
      },
      tagTap() { if (!this.data.tagMoved) this.open() },
    },
  })
}

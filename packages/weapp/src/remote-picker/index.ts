import { RemoteSearch } from '../core/index'

type Id = number | string
type Item = Record<string, unknown> & { id: Id }
export type RemoteFetchFn = (url: string, params: Record<string, unknown>) => Promise<Item[]>

interface Priv { search: RemoteSearch<Item>; fetchFn: RemoteFetchFn | null; cached: Item | null; paramsKey: string; observedValue?: Id | null }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared' },
  externalClasses: ['custom-class'],
  properties: {
    value: { type: null, value: null },
    url: { type: String, value: '' },
    params: { type: Object, value: {} },
    keywordParam: { type: String, value: 'keyword' },
    selectedIdParam: { type: String, value: 'selectedId' },
    perPage: { type: Number, value: 50 },
    perPageParam: { type: String, value: 'perPage' },
    debounceMs: { type: Number, value: 300 },
    autoload: { type: Boolean, value: true },
    title: { type: String, value: '请选择' },
    label: { type: String, value: '' },
    labelInline: { type: Boolean, value: false },
    placeholder: { type: String, value: '请选择' },
    labelKey: { type: String, value: 'name' },
    subLabelKey: { type: String, value: '' },
    clearable: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false },
    arrowIcon: { type: String, value: 'arrow-right' },
    zIndex: { type: Number, value: 100 },
    emptyText: { type: String, value: '' },
    noMatchText: { type: String, value: '' },
    showCancel: { type: Boolean, value: true },
    cancelText: { type: String, value: '取消' },
    confirmText: { type: String, value: '确定' },
    safeAreaInsetBottom: { type: Boolean, value: false },
    portalStyle: { type: String, value: '' },
  },
  data: { show: false, draft: null as Id | null, display: '', options: [] as Item[], loading: false, error: false, keyword: '' },
  observers: {
    value() {
      this.refreshDisplay()
      const self = this as unknown as Priv
      if (self.observedValue === this.data.value) return
      self.observedValue = this.data.value as Id | null
      this.resolveSelected()
    },
    labelKey() { this.refreshDisplay() },
    params(params: Record<string, unknown>) {
      const self = this as unknown as Priv
      const key = JSON.stringify(params)
      if (self.search && key !== self.paramsKey) { self.paramsKey = key; void self.search.load() }
    },
  },
  lifetimes: {
    created() {
      const self = this as unknown as Priv
      self.fetchFn = null
      self.cached = null
    },
    attached() {
      const self = this as unknown as Priv
      self.paramsKey = JSON.stringify(this.data.params)
      self.search = new RemoteSearch<Item>({
        debounceMs: this.data.debounceMs,
        onChange: (s) => {
          this.setData({ options: s.options, loading: s.loading, error: s.error, keyword: s.keyword })
          this.refreshDisplay()
        },
        request: (keyword) => {
          const p = this.data
          if (!self.fetchFn) return Promise.resolve([])
          const q: Record<string, unknown> = { ...p.params, [p.keywordParam]: keyword, [p.selectedIdParam]: p.value ?? '' }
          if (p.perPageParam) q[p.perPageParam] = p.perPage
          return self.fetchFn(p.url || '', q)
        },
      })
      this.resolveSelected()
    },
    detached() { (this as unknown as Priv).search?.dispose() },
  },
  methods: {
    /** 微信 properties 不能传函数：由页面注入 fetchFn（见规格端差异） */
    setFetchFn(fn: RemoteFetchFn) {
      const self = this as unknown as Priv
      self.fetchFn = fn
      if (this.data.value != null && self.search) void self.search.load()
    },
    resolveSelected() {
      const self = this as unknown as Priv
      const { value } = this.data
      if (value != null && self.search && self.fetchFn && self.cached?.id !== value) void self.search.load()
    },
    refreshDisplay() {
      const self = this as unknown as Priv
      const { value, labelKey, options } = this.data
      const hit = options.find((o) => o.id === value)
      if (hit) self.cached = hit
      const sel = value == null ? null : self.cached?.id === value ? self.cached : null
      this.setData({ display: sel ? String(sel[labelKey] ?? '') : '' })
    },
    open() {
      if (this.data.disabled) return
      const self = this as unknown as Priv
      this.setData({ show: true, draft: this.data.value as Id | null })
      if (this.data.autoload && self.search.needsInitialLoad()) void self.search.load()
    },
    onKeyword(e: WechatMiniprogram.CustomEvent) { (this as unknown as Priv).search.setKeyword(String(e.detail)) },
    retry() { void (this as unknown as Priv).search.load() },
    pick(e: WechatMiniprogram.TouchEvent) { this.setData({ draft: e.currentTarget.dataset.id }) },
    onPopupClose() {
      this.setData({ show: false })
      ;(this as unknown as Priv).search.resetKeyword()
    },
    cancel() {
      this.onPopupClose()
      this.triggerEvent('cancel')
    },
    confirm() {
      const { draft, options } = this.data
      if (draft == null) return
      const item = options.find((o) => o.id === draft) ?? null
      if (item) (this as unknown as Priv).cached = item
      this.onPopupClose()
      this.setData({ value: draft })
      this.refreshDisplay()
      this.triggerEvent('change', item)
    },
    clear() {
      if (this.data.disabled) return
      this.setData({ value: null })
      this.refreshDisplay()
      this.triggerEvent('change', null)
    },
  },
})

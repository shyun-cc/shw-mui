import { showActionSheet } from '../feedback/api'
interface Option { value: string | number; name: string; subname?: string; disabled?: boolean }
interface Private { generation?: number }
Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true }, externalClasses: ['custom-class'],
  properties: {
    sortText: { type: String, value: '默认排序' }, filterText: { type: String, value: '筛选' }, active: Boolean, showSort: { type: Boolean, value: true }, customStyle: String,
    sortIcon: { type: String, value: 'sort' }, filterIcon: { type: String, value: 'filter' }, showArrow: { type: Boolean, value: true }, block: { type: Boolean, value: true }, sortDisabled: Boolean, filterCount: Number, filterBadge: { type: String, value: 'text-dot' },
    sortOptions: { type: Array, value: [] }, sortValue: { type: null, value: null }, customSort: Boolean, customFilter: Boolean,
  },
  data: { pending: false },
  lifetimes: { detached() { const self = this as unknown as Private; self.generation = (self.generation ?? 0) + 1 } },
  methods: {
    async sort() {
      if (this.properties.sortDisabled || this.data.pending) return
      this.triggerEvent('sort')
      const options = (this.properties.sortOptions as Option[]).map(item => ({ ...item }))
      if (!options.length) return
      const self = this as unknown as Private
      const generation = self.generation
      this.setData({ pending: true })
      try {
        const result = await showActionSheet({ itemList: options, activeIndex: options.findIndex(item => item.value === this.properties.sortValue) })
        if (generation !== self.generation) return
        const value = options[result.tapIndex].value
        this.setData({ sortValue: value }); this.triggerEvent('sortChange', { value })
      } catch (error) {
        if (generation === self.generation && (error as Error).message !== 'showActionSheet:fail cancel') { console.error(error); this.triggerEvent('error', { error }) }
      } finally { if (generation === self.generation) this.setData({ pending: false }) }
    },
    filter() { this.triggerEvent('filter') },
  },
})

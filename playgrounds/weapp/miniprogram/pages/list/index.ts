import { themedPage } from '../../common/theme-page'
import { BRANDS, BUILDINGS, LANDLORDS, SORTS, STATUS, type Building } from '../../common/mock'

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
interface Filter { landlord: number | null; brand: number | null; status: number | null }
const EMPTY: Filter = { landlord: null, brand: null, status: null }

function query(keyword: string, sort: string, f: Filter) {
  const list = BUILDINGS.filter((b) =>
    b.name.includes(keyword)
    && (f.landlord === null || b.landlord === LANDLORDS.find((l) => l.id === f.landlord)?.name)
    && (f.brand === null || b.brand === BRANDS.find((x) => x.id === f.brand)?.name)
    && (f.status === null || b.status === f.status))
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'code') list.sort((a, b) => a.code.localeCompare(b.code))
  return list.map((b: Building) => ({ ...b, avatar: b.name.slice(0, 1) }))
}

// 列表页：搜索 + 排序 + 筛选 + 卡片列表 + 底部统计与新增（结构与 H5 列表页一致）。
themedPage(
  {
    keyword: '', sort: 'default', sorts: SORTS, filter: { ...EMPTY }, draft: { ...EMPTY }, filterActive: false, filterOpen: false,
    landlords: LANDLORDS, brands: BRANDS, statuses: STATUS, list: query('', 'default', EMPTY),
  },
  {
    refresh(this: Inst) { this.setData({ list: query(this.data.keyword, this.data.sort, this.data.filter) }) },
    onKeyword(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ keyword: String(e.detail) }) },
    onSearch(this: Inst) { (this as unknown as { refresh(): void }).refresh() },
    onSort(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const d = e.detail as unknown
      this.setData({ sort: typeof d === 'object' && d ? String((d as { value: string }).value) : String(d) })
      ;(this as unknown as { refresh(): void }).refresh()
    },
    openFilter(this: Inst) { this.setData({ draft: { ...this.data.filter }, filterOpen: true }) },
    closeFilter(this: Inst) { this.setData({ filterOpen: false }) },
    onDraft(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const key = e.currentTarget.dataset.key as keyof Filter
      const item = e.detail as { id: number } | null
      const draft = { ...this.data.draft, [key]: item ? item.id : null }
      if (key === 'landlord' && !item) draft.brand = null
      this.setData({ draft })
    },
    resetFilter(this: Inst) { this.setData({ draft: { ...EMPTY } }) },
    confirmFilter(this: Inst) {
      const f = this.data.draft as Filter
      this.setData({ filter: f, filterOpen: false, filterActive: f.landlord !== null || f.brand !== null || f.status !== null })
      ;(this as unknown as { refresh(): void }).refresh()
    },
    toDetail(this: Inst, e: WechatMiniprogram.TouchEvent) { wx.navigateTo({ url: `/pages/detail/index?id=${e.currentTarget.dataset.id}` }) },
    toCreate() { wx.navigateTo({ url: '/pages/edit/index' }) },
  },
)

import { themedPage } from '../../common/theme-page'

type CheckboxChangeEvent = Omit<WechatMiniprogram.CustomEvent, 'detail'> & { detail: boolean }

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
const items = [
  { id: 'notes', title: '随手笔记', description: '记录灵感与想法', disabled: false },
  { id: 'reading', title: '阅读清单', description: '收藏想读的内容', disabled: false },
  { id: 'photos', title: '照片整理', description: '整理喜欢的照片', disabled: false },
  { id: 'archive', title: '归档资料', description: '此项目暂不可选择', disabled: true },
]
const enabledIds = items.filter(item => !item.disabled).map(item => item.id)
function selectionState(selectedIds: string[]) {
  const selectedCount = enabledIds.filter(id => selectedIds.includes(id)).length
  return {
    selectedIds, selectedCount,
    allSelected: selectedCount === enabledIds.length,
    mixed: selectedCount > 0 && selectedCount < enabledIds.length,
    items: items.map(item => ({ ...item, selected: selectedIds.includes(item.id) })),
  }
}
themedPage({ ...selectionState(['notes']), enabledCount: enabledIds.length }, {
  onItemChange(this: Inst, event: CheckboxChangeEvent) {
    const id = String(event.currentTarget.dataset.id)
    if (!enabledIds.includes(id)) return
    const selectedIds = this.data.selectedIds as string[]
    this.setData(selectionState(event.detail ? [...new Set([...selectedIds, id])] : selectedIds.filter(value => value !== id)))
  },
  onSelectAll(this: Inst, event: CheckboxChangeEvent) {
    this.setData(selectionState(event.detail ? [...enabledIds] : []))
  },
})

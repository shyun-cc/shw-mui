/** 图文操作菜单的业务数据；各端独立实现 UI。 */
export interface MoreMenuItem {
  name: string | number
  text: string
  icon: string
  type?: 'danger'
  disabled?: boolean
}
export interface MoreMenuEntry { index: number; item: MoreMenuItem }
export interface MoreMenuGroup { danger: boolean; entries: MoreMenuEntry[] }

/** 过滤缺少必要展示数据的项，保留原始索引与分组顺序。 */
export function groupMoreMenuItems(items: readonly MoreMenuItem[] = []): MoreMenuGroup[] {
  const groups: MoreMenuGroup[] = []
  items.forEach((item, index) => {
    if (!item || (typeof item.name !== 'string' && !(typeof item.name === 'number' && Number.isFinite(item.name))) || typeof item.text !== 'string' || !item.text.trim() || typeof item.icon !== 'string' || !item.icon.trim()) return
    const danger = item.type === 'danger'
    let group = groups[groups.length - 1]
    if (!group || group.danger !== danger) {
      group = { danger, entries: [] }
      groups.push(group)
    }
    group.entries.push({ index, item: { ...item } })
  })
  return groups
}

/** ListPicker 本地搜索过滤（主/副文字包含关键字，忽略大小写）。 */
export function filterItems<T extends Record<string, unknown>>(items: T[], keyword: string, labelKey: string, subLabelKey = ''): T[] {
  const k = keyword.trim().toLowerCase()
  if (!k) return items
  return items.filter((it) =>
    [labelKey, subLabelKey].filter(Boolean).some((key) => String(it[key] ?? '').toLowerCase().includes(k)),
  )
}

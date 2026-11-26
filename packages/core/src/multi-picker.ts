/** 平台无关的多选树、作用域勾选及确认结果。 */
export type MultiPickerId = string | number
export interface MultiPickerOption {
  id: MultiPickerId
  name?: string
  disabled?: boolean
  children?: MultiPickerOption[]
  [key: string]: unknown
}
export interface MultiPickerEntry {
  id: MultiPickerId
  label: string
  subLabel: string
  path: string[]
  pathIds: MultiPickerId[]
  disabled: boolean
  branch: boolean
  children: MultiPickerEntry[]
  /** 当前节点下可参与批量操作的未禁用叶子。 */
  leafIds: MultiPickerId[]
  option: MultiPickerOption
}
export interface MultiPickerResult {
  values: MultiPickerId[]
  options: MultiPickerOption[]
  paths: string[][]
}
export interface MultiPickerConfig {
  tree?: boolean
  labelKey?: string
  subLabelKey?: string
}
export type MultiPickerState = 'none' | 'some' | 'all'

export function createMultiPickerTree(
  options: readonly MultiPickerOption[],
  config: MultiPickerConfig = {},
): MultiPickerEntry[] {
  const seen = new Set<MultiPickerId>()
  const { tree = false, labelKey = 'name', subLabelKey = '' } = config
  function visit(source: readonly MultiPickerOption[], path: string[], pathIds: MultiPickerId[], inheritedDisabled: boolean): MultiPickerEntry[] {
    const result: MultiPickerEntry[] = []
    for (const option of source) {
      if (!option || (typeof option.id !== 'string' && typeof option.id !== 'number') || seen.has(option.id)) continue
      seen.add(option.id)
      const label = String(option[labelKey] ?? '')
      const disabled = inheritedDisabled || !!option.disabled
      const nextPath = [...path, label], nextIds = [...pathIds, option.id]
      const rawChildren = tree && Array.isArray(option.children) ? option.children : []
      const children = visit(rawChildren, nextPath, nextIds, disabled)
      // 非空 children 的结构无有效子项时，不能把原本的分组意外变成可选叶子。
      const leafIds = rawChildren.length ? children.flatMap(child => child.leafIds) : disabled ? [] : [option.id]
      result.push({
        id: option.id, label, subLabel: subLabelKey ? String(option[subLabelKey] ?? '') : '',
        path: nextPath, pathIds: nextIds, disabled, branch: rawChildren.length > 0, children, leafIds, option,
      })
    }
    return result
  }
  return visit(Array.isArray(options) ? options : [], [], [], false)
}

export function flattenMultiPickerEntries(entries: readonly MultiPickerEntry[]): MultiPickerEntry[] {
  const result: MultiPickerEntry[] = []
  function visit(items: readonly MultiPickerEntry[]) {
    for (const entry of items) { result.push(entry); visit(entry.children) }
  }
  visit(entries)
  return result
}

export function normalizeMultiPickerValues(values: readonly MultiPickerId[], entries: readonly MultiPickerEntry[]): MultiPickerId[] {
  const leaves = new Set(flattenMultiPickerEntries(entries).filter(entry => !entry.branch).map(entry => entry.id))
  return [...new Set(Array.isArray(values) ? values : [])].filter(id => leaves.has(id))
}

export function filterMultiPickerEntries(entries: readonly MultiPickerEntry[], keyword: string): MultiPickerEntry[] {
  const query = String(keyword ?? '').trim().toLocaleLowerCase()
  return entries.filter(entry => !query || [entry.label, entry.subLabel, entry.path.join(' / ')].join(' ').toLocaleLowerCase().includes(query))
}

export function getMultiPickerState(ids: readonly MultiPickerId[], values: readonly MultiPickerId[]): MultiPickerState {
  const scope = new Set(ids), selected = new Set(values)
  if (!scope.size) return 'none'
  let count = 0
  for (const id of scope) if (selected.has(id)) count++
  return count === scope.size ? 'all' : count ? 'some' : 'none'
}

export function toggleMultiPickerValues(values: readonly MultiPickerId[], ids: readonly MultiPickerId[]): MultiPickerId[] {
  const scope = new Set(ids)
  return getMultiPickerState(ids, values) === 'all'
    ? [...new Set(values)].filter(id => !scope.has(id))
    : [...new Set([...values, ...ids])]
}

export function getMultiPickerResult(values: readonly MultiPickerId[], entries: readonly MultiPickerEntry[]): MultiPickerResult {
  const normalized = normalizeMultiPickerValues(values, entries)
  const byId = new Map(flattenMultiPickerEntries(entries).map(entry => [entry.id, entry]))
  return {
    values: normalized,
    options: normalized.map(id => byId.get(id)!.option),
    paths: normalized.map(id => [...byId.get(id)!.path]),
  }
}

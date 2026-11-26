/** SelectionSheet 平台无关的选项身份和草稿规则。 */
export type SelectionSheetKey = string | number
export type SelectionSheetValue = SelectionSheetKey | SelectionSheetKey[] | null
export interface SelectionSheetOption {
  value: SelectionSheetKey
  text: string
  subText?: string
  disabled?: boolean
}
export interface SelectionSheetResult {
  value: SelectionSheetValue
  options: SelectionSheetOption[]
}
export function selectionSheetOptions(options: readonly SelectionSheetOption[]): SelectionSheetOption[] {
  const seen = new Set<SelectionSheetKey>()
  return options.filter(option => {
    if (!option || (typeof option.value !== 'string' && typeof option.value !== 'number') || (typeof option.value === 'number' && !Number.isFinite(option.value)) || typeof option.text !== 'string' || seen.has(option.value)) return false
    seen.add(option.value)
    return true
  })
}
export function selectionSheetValues(value: SelectionSheetValue | undefined, multiple: boolean, options: readonly SelectionSheetOption[]): SelectionSheetKey[] {
  const values = Array.isArray(value) ? value : value == null ? [] : [value]
  const available = new Set(options.map(option => option.value))
  const valid = [...new Set(values)].filter(key => available.has(key))
  return multiple ? valid : valid.slice(0, 1)
}
export function selectionSheetResult(values: readonly SelectionSheetKey[], multiple: boolean, options: readonly SelectionSheetOption[]): SelectionSheetResult {
  const keys = selectionSheetValues([...values], multiple, options)
  return {
    value: multiple ? keys : (keys[0] ?? null),
    options: keys.map(key => options.find(option => option.value === key)!),
  }
}

// 两端演示数据保持一致；仅用于展示通用选项与换行。
export type DemoKey = string | number
export type DemoValue = DemoKey | DemoKey[] | null
export interface DemoOption { value: DemoKey; text: string; subText?: string; disabled?: boolean }
export const BASIC_OPTIONS: DemoOption[] = [
  { value: 'recommended', text: '推荐选项' },
  { value: 'recent', text: '最近使用' },
  { value: 'long', text: '这是一段较长的选项文字，完整换行展示，不省略任何内容' },
  { value: 'disabled', text: '暂不可选', disabled: true },
]
export const DETAIL_OPTIONS: DemoOption[] = [
  { value: 'standard', text: '标准选项', subText: '包含基础功能，适合日常使用' },
  { value: 'extended', text: '扩展选项', subText: '提供更多可选能力，副文本可以完整换行展示详细说明' },
  { value: 'simple', text: '仅主文本也可使用' },
  { value: 'disabled', text: '暂不可选', subText: '此选项当前不可选择', disabled: true },
]
export const GRID_OPTIONS: DemoOption[] = [
  { value: 'a', text: '选项 A' },
  { value: 'b', text: '选项 B' },
  { value: 'long', text: '较长的双列选项文字也会完整换行展示' },
  { value: 'english', text: 'LongUnbrokenOptionTextForWrapping' },
  { value: 'e', text: '选项 E' },
  { value: 'disabled', text: '暂不可选', disabled: true },
]
export function committedText(value: DemoValue, options: DemoOption[]): string {
  const values = Array.isArray(value) ? value : value === null ? [] : [value]
  return values.map(key => options.find(option => option.value === key)?.text ?? String(key)).join('、') || '未选择'
}
export function switchValue(value: DemoValue, multiple: boolean): DemoValue {
  return multiple ? value === null ? [] : Array.isArray(value) ? value : [value] : Array.isArray(value) ? value[0] ?? null : value
}

import type { PickerOption } from './picker.js'

/** gf-lib Region 的小驼峰接口表示；必须传入完整扁平列表。 */
export interface RegionItem {
  adcode: string
  parentCode: string
  level: number
  name?: string
  fullname?: string
  path?: string
  lat?: number
  lng?: number
  pinyin?: string
}
/** gf-lib Region 无 JSON tag，Go 标准 JSON 编码保留导出字段名。 */
export interface GfRegionItem {
  Adcode: string
  ParentCode: string
  Level: number
  Name?: string
  Fullname?: string
  Path?: string
  Lat?: number
  Lng?: number
  Pinyin?: string
}
export type RegionInput = RegionItem | GfRegionItem
export interface RegionOption extends PickerOption {
  value: string
  region: RegionItem
  children: RegionOption[]
}
export interface RegionPickerResult {
  value: string
  values: string[]
  labels: string[]
  regions: RegionItem[]
  path: string
}

/** 构建最多三级、层级严格递增的树；孤儿不提升为根，输入不被修改。 */
export function regionColumns(regions: readonly RegionInput[]): RegionOption[] {
  const byCode = new Map<string, RegionOption>()
  for (const item of regions) {
    if (!item || typeof item !== 'object') continue
    const region: RegionItem = 'Adcode' in item ? {
      adcode: item.Adcode, parentCode: item.ParentCode, level: item.Level,
      name: item.Name, fullname: item.Fullname, path: item.Path,
      lat: item.Lat, lng: item.Lng, pinyin: item.Pinyin,
    } : { ...item }
    if (typeof region.adcode !== 'string' || !/^\d{9}$/.test(region.adcode)
      || typeof region.parentCode !== 'string' || ![1, 2, 3].includes(region.level)
      || byCode.has(region.adcode)) continue
    byCode.set(region.adcode, {
      text: region.fullname || region.name || region.adcode,
      value: region.adcode, region, children: [],
    })
  }
  const roots: RegionOption[] = []
  for (const node of byCode.values()) {
    if (node.region.level === 1 && node.region.parentCode === '') roots.push(node)
    else {
      const parent = byCode.get(node.region.parentCode)
      if (parent && node.region.level === parent.region.level + 1) parent.children.push(node)
    }
  }
  return roots
}

export function regionSelection(nodes: readonly RegionOption[]): RegionPickerResult {
  const values = nodes.map((node) => node.value)
  return {
    value: values[values.length - 1] ?? '', values,
    labels: nodes.map((node) => node.text),
    regions: nodes.map((node) => ({ ...node.region })),
    path: values.length ? `/${values.join('/')}/` : '',
  }
}

/** 精确回显，不把未找到的旧值显示成第一项。 */
export function findRegionPath(columns: readonly RegionOption[], value: string): RegionOption[] {
  if (!value) return []
  for (const node of columns) {
    if (node.value === value) return [node]
    const child = findRegionPath(node.children, value)
    if (child.length) return [node, ...child]
  }
  return []
}

/** 按各列值还原有效叶子；父级无效后不再使用旧的后代值。 */
export function resolveRegionPath(columns: readonly RegionOption[], values: readonly (string | number)[]): RegionOption[] {
  const path: RegionOption[] = []
  let options = columns
  let fallback = false
  while (options.length) {
    const matched = fallback ? undefined : options.find((node) => node.value === values[path.length])
    if (!matched) fallback = true
    const node = matched ?? options[0]
    path.push(node)
    options = node.children
  }
  return path
}

/** 渲染层只接收当前可见列的文本和编码，不重复传递整树及节点元数据。 */
export function regionPickerColumns(columns: readonly RegionOption[], values: readonly string[]): PickerOption[][] {
  const result: PickerOption[][] = []
  let options = columns
  for (const node of resolveRegionPath(columns, values)) {
    result.push(options.map(({ text, value }) => ({ text, value })))
    options = node.children
  }
  return result
}

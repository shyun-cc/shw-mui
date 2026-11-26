/** Picker 数据归一化（单列 / 多列 / 级联），两端共用。 */
export interface PickerOption { text: string; value: string | number; disabled?: boolean; children?: PickerOption[]; [k: string]: unknown }
export interface PickerFieldNames { text?: string; value?: string; children?: string }
export interface PickerResult { selectedValues: (string | number)[]; selectedOptions: PickerOption[]; selectedIndexes: number[] }

type Raw = Record<string, unknown>

function normalize(raw: Raw, f: Required<PickerFieldNames>): PickerOption {
  const children = raw[f.children] as Raw[] | undefined
  return {
    ...raw,
    text: String(raw[f.text] ?? ''),
    value: raw[f.value] as string | number,
    disabled: !!raw.disabled,
    children: Array.isArray(children) ? children.map((c) => normalize(c, f)) : undefined,
  }
}

/** 找到 value 对应的可用项下标；不存在或禁用时取最近的可用项（优先向后）。 */
export function pickIndex(options: PickerOption[], value: unknown, preferred = -1): number {
  if (!options.length) return -1
  let i = preferred >= 0 ? preferred : options.findIndex((o) => o.value === value)
  if (i < 0) i = 0
  return nearestEnabled(options, i)
}

export function nearestEnabled(options: PickerOption[], index: number): number {
  const i = Math.min(Math.max(index, 0), options.length - 1)
  for (let d = 0; d < options.length; d++) {
    if (options[i + d] && !options[i + d].disabled) return i + d
    if (options[i - d] && !options[i - d].disabled) return i - d
  }
  return i
}

/**
 * 由 columns 与当前选中值（或某列新下标）解析出各列选项与选中下标。
 * changed：某列用户滑动后的 { column, index }；级联时其后各列回到首个可用项。
 */
export function resolvePicker(
  columns: unknown[],
  values: (string | number)[],
  fieldNames: PickerFieldNames = {},
  changed?: { column: number; index: number },
): { columns: PickerOption[][]; result: PickerResult } {
  const f = { text: 'text', value: 'value', children: 'children', ...fieldNames }
  const list = (columns ?? []) as Raw[]
  const multi = Array.isArray(list[0])
  const cascade = !multi && list.some((o) => Array.isArray((o as Raw)?.[f.children]))
  const cols: PickerOption[][] = []
  const indexes: number[] = []

  if (multi) {
    ;(list as unknown as Raw[][]).forEach((col, c) => {
      const opts = col.map((o) => normalize(o, f))
      cols.push(opts)
      indexes.push(changed?.column === c ? nearestEnabled(opts, changed.index) : pickIndex(opts, values[c]))
    })
  } else if (cascade) {
    let opts = list.map((o) => normalize(o, f))
    for (let c = 0; opts.length; c++) {
      cols.push(opts)
      let idx: number
      if (changed && c === changed.column) idx = nearestEnabled(opts, changed.index)
      else if (changed && c > changed.column) idx = nearestEnabled(opts, 0)
      else idx = pickIndex(opts, values[c])
      indexes.push(idx)
      opts = opts[idx]?.children ?? []
    }
  } else {
    const opts = list.map((o) => normalize(o, f))
    cols.push(opts)
    indexes.push(changed ? nearestEnabled(opts, changed.index) : pickIndex(opts, values[0]))
  }
  const selectedOptions = cols.map((c, i) => c[indexes[i]]).filter(Boolean)
  return {
    columns: cols,
    result: { selectedOptions, selectedValues: selectedOptions.map((o) => o.value), selectedIndexes: indexes },
  }
}

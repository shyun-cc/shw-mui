/** 数字键盘键值；不依赖任何端 API。 */
export type NumberKey = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | '-' | 'X' | 'delete'

export const NUMBER_KEYS: readonly NumberKey[] = Object.freeze(['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'delete'])

/** 保留字符串输入中间态；超出位数或无效按键返回原值。 */
export function applyNumberKey(value: string, key: NumberKey, maxIntegerLength = 9, decimalLength = 2): string {
  if (key === 'delete') return value.slice(0, -1)
  if (key === '-') return value.startsWith('-') ? value.slice(1) : `-${value}`
  const max = Number.isFinite(maxIntegerLength) && maxIntegerLength >= 1 ? Math.floor(maxIntegerLength) : 9
  const precision = Number.isFinite(decimalLength) ? Math.max(0, Math.floor(decimalLength)) : 2
  if (key === '.') {
    if (precision === 0 || value.includes('.')) return value
    if (value === '' || value === '-') return `${value}0.`
    return `${value}.`
  }
  if (!/^[0-9]$/.test(key)) return value
  const next = value === '0' ? key : value === '-0' ? `-${key}` : value + key
  const unsigned = next.startsWith('-') ? next.slice(1) : next
  const [integer, decimal] = unsigned.split('.')
  if (integer.length > max || (decimal !== undefined && decimal.length > precision)) return value
  return next
}

/** 身份证输入约束；保留前导零，不执行地区/生日/校验位验证。 */
export function applyIdCardKey(value: string, key: NumberKey): string {
  if (key === 'delete') return value.slice(0, -1)
  if (!/^[0-9]{0,17}$/.test(value)) return value
  if (key === 'X') return value.length === 17 ? value + 'X' : value
  return /^[0-9]$/.test(key) ? value + key : value
}

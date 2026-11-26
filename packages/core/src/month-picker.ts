import type { PickerOption } from './picker.js'

export type MonthInput = string | Date
export interface MonthBounds { min: number; max: number; valid: boolean }

/** Local calendar month number; day and timezone never enter the selection value. */
export function parseMonth(value: MonthInput | undefined | null): number | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.getFullYear() * 12 + value.getMonth()
  }
  if (typeof value !== 'string') return null
  const match = /^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2})?$/.exec(value)
  return match ? Number(match[1]) * 12 + Number(match[2]) - 1 : null
}

export function formatMonth(month: number): string {
  return `${String(Math.floor(month / 12)).padStart(4, '0')}-${String(month % 12 + 1).padStart(2, '0')}`
}

/** Missing boundaries retain the former DatePicker's ±10-year default. */
export function monthBounds(minDate?: MonthInput, maxDate?: MonthInput, today = new Date()): MonthBounds {
  const year = today.getFullYear()
  const min = minDate === undefined || minDate === '' ? (year - 10) * 12 : parseMonth(minDate)
  const max = maxDate === undefined || maxDate === '' ? (year + 10) * 12 + 11 : parseMonth(maxDate)
  return { min: min ?? 0, max: max ?? -1, valid: min !== null && max !== null && min <= max }
}

export function clampMonth(month: number | null, bounds: MonthBounds): number | null {
  if (!bounds.valid) return null
  return Math.max(bounds.min, Math.min(bounds.max, month ?? bounds.min))
}

export function monthColumns(bounds: MonthBounds): PickerOption[] {
  if (!bounds.valid) return []
  const years: PickerOption[] = []
  for (let year = Math.floor(bounds.min / 12); year <= Math.floor(bounds.max / 12); year++) {
    const children: PickerOption[] = []
    for (let month = 1; month <= 12; month++) {
      const key = year * 12 + month - 1
      children.push({ text: `${month}月`, value: month, disabled: key < bounds.min || key > bounds.max })
    }
    years.push({ text: `${year}年`, value: year, children })
  }
  return years
}

export function monthValues(month: number | null): number[] {
  return month === null ? [] : [Math.floor(month / 12), month % 12 + 1]
}

export function selectedMonth(values: (string | number)[], bounds: MonthBounds): number | null {
  if (values.length < 2) return null
  const year = Number(values[0])
  const month = Number(values[1])
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return null
  const key = year * 12 + month - 1
  return bounds.valid && key >= bounds.min && key <= bounds.max ? key : null
}

import type { PickerOption } from './picker.js'
export interface TimeBounds { min: number; max: number; valid: boolean }
export function parseTime(value: string | undefined | null): number | null {
 if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return null
 const [hour, minute] = value.split(':').map(Number)
 return hour * 60 + minute
}
export function formatTime(value: number): string { return String(Math.floor(value / 60)).padStart(2, '0') + ':' + String(value % 60).padStart(2, '0') }
export function timeBounds(minTime = '', maxTime = ''): TimeBounds {
 const min = minTime === '' ? 0 : parseTime(minTime), max = maxTime === '' ? 1439 : parseTime(maxTime)
 return { min: min ?? 0, max: max ?? -1, valid: min !== null && max !== null && min <= max }
}
function stepValue(step: number): number { return Number.isFinite(step) && step > 0 ? Math.max(1, Math.min(60, Math.floor(step))) : 1 }
function candidates(bounds: TimeBounds, step: number): number[] {
 if (!bounds.valid) return []
 const values: number[] = [], stride = stepValue(step)
 for (let hour = 0; hour < 24; hour++) for (let minute = 0; minute < 60; minute += stride) {
  const value = hour * 60 + minute
  if (value >= bounds.min && value <= bounds.max) values.push(value)
 }
 return values
}
export function clampTime(value: number | null, bounds: TimeBounds, step = 1): number | null {
 const values = candidates(bounds, step)
 if (!values.length) return null
 const target = value ?? values[0]!
 return values.reduce((best, next) => Math.abs(next - target) < Math.abs(best - target) ? next : best, values[0]!)
}
export function timeColumns(bounds: TimeBounds, step = 1): PickerOption[] {
 const hours: PickerOption[] = []
 for (const value of candidates(bounds, step)) {
  const hour = Math.floor(value / 60), minute = value % 60
  let column = hours.find(item => item.value === hour)
  if (!column) { column = { text: String(hour).padStart(2, '0') + '时', value: hour, children: [] }; hours.push(column) }
  column.children!.push({ text: String(minute).padStart(2, '0') + '分', value: minute })
 }
 return hours
}
export function timeValues(value: number | null): number[] { return value === null ? [] : [Math.floor(value / 60), value % 60] }
export function selectedTime(values: (string | number)[], bounds: TimeBounds, step = 1): number | null {
 if (values.length < 2 || values.slice(0, 2).some(value => typeof value === 'string' && !/^\d{1,2}$/.test(value))) return null
 const hour = Number(values[0]), minute = Number(values[1])
 if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
 const value = hour * 60 + minute
 return candidates(bounds, step).includes(value) ? value : null
}

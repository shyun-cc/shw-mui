import { formatDate, type CalendarCellView, type DateRange } from './calendar.js'
export interface CalendarDayInfo { topInfo?: string; bottomInfo?: string; text?: string; disabled?: boolean; className?: string }
export type CalendarDay = Omit<Readonly<CalendarCellView>, 'disabled'> & { readonly date: string; text: string; topInfo: string; bottomInfo: string; className: string; disabled: boolean }
export type CalendarFormatter = (day: CalendarDay) => CalendarDay | Partial<CalendarDay> | void
export function decorateCalendarDay(cell: CalendarCellView, info: CalendarDayInfo = {}, labels: { rangeStart?: string; rangeEnd?: string; rangeStartText?: string; rangeEndText?: string } = {}): CalendarDay {
 const date = typeof cell.value === 'string' ? cell.value : ''
 let bottomInfo = String(info.bottomInfo ?? '')
 if (date && date === labels.rangeStart && labels.rangeStartText) bottomInfo = labels.rangeStartText
 else if (date && date === labels.rangeEnd && labels.rangeEndText) bottomInfo = labels.rangeEndText
 return { ...cell, date, text: String(info.text ?? cell.label), topInfo: String(info.topInfo ?? ''), bottomInfo, className: String(info.className ?? ''), disabled: cell.disabled || !!info.disabled }
}
export function rangeHasDisabledDate(range: DateRange, disabled: (date: string) => boolean): boolean {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(range.start) || !/^\d{4}-\d{2}-\d{2}$/.test(range.end) || range.start > range.end) return true
 let date = range.start
 while (date <= range.end) {
  if (disabled(date)) return true
  const [year, month, day] = date.split('-').map(Number)
  const next = formatDate(new Date(year!, month! - 1, day! + 1))
  if (next <= date || !/^\d{4}-\d{2}-\d{2}$/.test(next)) return true
  date = next
 }
 return false
}

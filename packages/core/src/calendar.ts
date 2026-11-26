/** 日历纯逻辑（两端共享，供 calendar-panel / range-calendar 使用）。日期字符串统一 YYYY-MM-DD（本地时区）。 */

export interface YearMonth { year: number; month: number /* 1-12 */ }
export interface DateRange { start: string; end: string }
export interface DateRangePreset { label: string; getValue: () => DateRange }
export type CalendarMode = 'date' | 'month' | 'decade' | 'century'

export interface CalendarNavState {
  mode: CalendarMode
  ym: YearMonth
  decadeStart: number
  centuryStart: number
}

export interface CalendarMarks {
  firstDayOfWeek?: number
  selected?: string
  rangeStart?: string
  rangeEnd?: string
  minDate?: string
  maxDate?: string
}

export interface CalendarCellView {
  key: string
  /** date 视图为 YYYY-MM-DD；其余视图为格子值（月 / 年 / 年代起点） */
  value: string | number
  label: string
  disabled: boolean
  selected: boolean
  today: boolean
  inRange: boolean
  /** date 视图：非本月；decade 视图：边界年 */
  outside: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')

export function formatDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export function todayStr(now: Date = new Date()): string {
  return formatDate(now)
}
export function parseYearMonth(dateStr: string): YearMonth {
  const [y, m] = dateStr.split('-').map(Number)
  return { year: y, month: m }
}
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}
export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  const idx = ym.year * 12 + (ym.month - 1) + delta
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 }
}
export const decadeOf = (year: number) => Math.floor(year / 10) * 10
export const centuryOf = (year: number) => Math.max(1900, Math.floor(year / 100) * 100)

/** 打开面板时的初始导航：有选中日期显示其所在月，否则本月 */
export function initialNav(focus: string, now: Date = new Date()): CalendarNavState {
  const ym = parseYearMonth(focus || todayStr(now))
  return { mode: 'date', ym, decadeStart: decadeOf(ym.year), centuryStart: centuryOf(ym.year) }
}

export function navTitle(s: CalendarNavState): string {
  if (s.mode === 'date') return `${s.ym.year}年${s.ym.month}月`
  if (s.mode === 'month') return `${s.ym.year}年`
  if (s.mode === 'decade') return `${s.decadeStart}-${s.decadeStart + 9}`
  return `${s.centuryStart}-${s.centuryStart + 119}`
}

export function navPrev(s: CalendarNavState): CalendarNavState {
  if (s.mode === 'date') return { ...s, ym: shiftMonth(s.ym, -1) }
  if (s.mode === 'month') return { ...s, ym: { ...s.ym, year: s.ym.year - 1 } }
  if (s.mode === 'decade') return { ...s, decadeStart: s.decadeStart - 10 }
  return { ...s, centuryStart: Math.max(1900, s.centuryStart - 100) }
}
export function navNext(s: CalendarNavState): CalendarNavState {
  if (s.mode === 'date') return { ...s, ym: shiftMonth(s.ym, 1) }
  if (s.mode === 'month') return { ...s, ym: { ...s.ym, year: s.ym.year + 1 } }
  if (s.mode === 'decade') return { ...s, decadeStart: s.decadeStart + 10 }
  return { ...s, centuryStart: s.centuryStart + 100 }
}
/** 点击标题下钻：date → month → decade → century（到底不变） */
export function navDrill(s: CalendarNavState): CalendarNavState {
  if (s.mode === 'date') return { ...s, mode: 'month' }
  if (s.mode === 'month') return { ...s, mode: 'decade', decadeStart: decadeOf(s.ym.year) }
  if (s.mode === 'decade') return { ...s, mode: 'century', centuryStart: centuryOf(s.decadeStart) }
  return s
}
/** 点击非 date 视图的格子：逐级返回 */
export function navPick(s: CalendarNavState, value: number): CalendarNavState {
  if (s.mode === 'month') return { ...s, mode: 'date', ym: { year: s.ym.year, month: value } }
  if (s.mode === 'decade') return { ...s, mode: 'month', ym: { year: value, month: s.ym.month } }
  if (s.mode === 'century') return { ...s, mode: 'decade', decadeStart: value }
  return s
}

export function isDateDisabled(dateStr: string, m: CalendarMarks): boolean {
  return (!!m.minDate && dateStr < m.minDate) || (!!m.maxDate && dateStr > m.maxDate)
}

/** 当前视图的格子（date 视图固定 6×7=42 格，默认周一开头） */
export function buildCells(s: CalendarNavState, m: CalendarMarks, now: Date = new Date()): CalendarCellView[] {
  const today = todayStr(now)
  const focus = m.selected || m.rangeStart || m.rangeEnd || today
  const focusYear = Number(focus.slice(0, 4))
  const focusMonth = Number(focus.slice(5, 7))
  const minYear = m.minDate ? Number(m.minDate.slice(0, 4)) : -Infinity
  const maxYear = m.maxDate ? Number(m.maxDate.slice(0, 4)) : Infinity
  const base = { today: false, inRange: false, outside: false }

  if (s.mode === 'date') {
    const { year, month } = s.ym
    const first = new Date(year, month - 1, 1).getDay()
    const offset = (first - normalizedWeekStart(m.firstDayOfWeek) + 7) % 7
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(year, month - 1, 1 - offset + i)
      const ds = formatDate(d)
      const edge = ds === m.rangeStart || ds === m.rangeEnd
      return {
        key: ds, value: ds, label: String(d.getDate()),
        disabled: isDateDisabled(ds, m),
        selected: ds === m.selected || edge,
        today: ds === today,
        inRange: !!m.rangeStart && !!m.rangeEnd && ds > m.rangeStart && ds < m.rangeEnd,
        outside: d.getMonth() !== month - 1,
      }
    })
  }
  if (s.mode === 'month') {
    const y = s.ym.year
    return Array.from({ length: 12 }, (_, i) => {
      const mo = i + 1
      const firstDay = `${y}-${pad(mo)}-01`
      const lastDay = `${y}-${pad(mo)}-${pad(daysInMonth(y, mo))}`
      return {
        ...base, key: `m${mo}`, value: mo, label: `${mo}月`,
        disabled: (!!m.minDate && lastDay < m.minDate) || (!!m.maxDate && firstDay > m.maxDate),
        selected: focusYear === y && focusMonth === mo,
      }
    })
  }
  if (s.mode === 'decade') {
    return Array.from({ length: 12 }, (_, i) => {
      const y = s.decadeStart - 1 + i
      return {
        ...base, key: `y${y}`, value: y, label: String(y),
        disabled: y < minYear || y > maxYear, selected: focusYear === y,
        outside: y < s.decadeStart || y > s.decadeStart + 9,
      }
    })
  }
  return Array.from({ length: 12 }, (_, i) => {
    const start = s.centuryStart + i * 10
    return {
      ...base, key: `d${start}`, value: start, label: `${start}-${start + 9}`,
      disabled: start + 9 < minYear || start > maxYear, selected: focusYear >= start && focusYear <= start + 9,
    }
  })
}

export const WEEKDAY_LABELS = ['一', '二', '三', '四', '五', '六', '日']

/**
 * 区间选择状态机：未选开始或两端都已选 → 本次为开始（清空结束）；
 * 已选开始未选结束 → 早于开始则替换开始，否则（含同日）为结束。
 */
export function selectRange(temp: DateRange, date: string): DateRange {
  if (!temp.start || temp.end) return { start: date, end: '' }
  if (date < temp.start) return { start: date, end: '' }
  return { start: temp.start, end: date }
}

/** 内置快捷预设：今天、近7天、近30天、近90天、本月（均基于调用时的当天） */
export function defaultRangePresets(): DateRangePreset[] {
  const back = (days: number): DateRange => {
    const end = new Date()
    const start = new Date()
    start.setDate(start.getDate() - days)
    return { start: formatDate(start), end: formatDate(end) }
  }
  return [
    { label: '今天', getValue: () => back(0) },
    { label: '近7天', getValue: () => back(6) },
    { label: '近30天', getValue: () => back(29) },
    { label: '近90天', getValue: () => back(89) },
    {
      label: '本月',
      getValue: () => {
        const now = new Date()
        return { start: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)), end: todayStr(now) }
      },
    },
  ]
}

function normalizedWeekStart(value = 1): number { return Number.isInteger(value) && value >= 0 && value <= 6 ? value : 1 }
export function calendarWeekdays(firstDayOfWeek = 1): string[] {
 const labels = ['日', '一', '二', '三', '四', '五', '六'], start = normalizedWeekStart(firstDayOfWeek)
 return Array.from({ length: 7 }, (_, index) => labels[(start + index) % 7])
}
export function clampCalendarNav(state: CalendarNavState, marks: CalendarMarks): CalendarNavState {
 let ym = state.ym
 const key = () => `${ym.year}-${pad(ym.month)}`
 if (marks.minDate && key() < marks.minDate.slice(0, 7)) ym = parseYearMonth(marks.minDate)
 if (marks.maxDate && key() > marks.maxDate.slice(0, 7)) ym = parseYearMonth(marks.maxDate)
 return { ...state, ym, decadeStart: decadeOf(ym.year), centuryStart: centuryOf(ym.year) }
}
export function calendarNavAvailable(state: CalendarNavState, marks: CalendarMarks): boolean {
 if (marks.minDate && marks.maxDate && marks.minDate > marks.maxDate) return false
 return buildCells(state, marks).some(cell => !cell.disabled && (state.mode !== 'date' || !cell.outside))
}
export function canNavigateCalendar(state: CalendarNavState, direction: -1 | 1, marks: CalendarMarks): boolean {
 const next = direction < 0 ? navPrev(state) : navNext(state)
 return navTitle(next) !== navTitle(state) && calendarNavAvailable(next, marks)
}

/* ---------- Calendar 时间设置（#316） ---------- */
/** '' 不带时间；'minute' → HH:mm；'second' → HH:mm:ss */
export type CalendarTimeMode = '' | 'minute' | 'second'

/** 拆分 'YYYY-MM-DD[ HH:mm[:ss]]'：date 为前 10 位日期（不合法为 ''），time 为其后的时间部分 */
export function splitDateTime(value: string | undefined | null): { date: string; time: string } {
 const m = /^(\d{4}-\d{2}-\d{2})(?:[ T](.*))?$/.exec(String(value ?? '').trim())
 return m ? { date: m[1]!, time: (m[2] ?? '').trim() } : { date: '', time: '' }
}

/** 时间输入框过滤：只留数字、最多 2 位 */
export function sanitizeTimeField(raw: string | number | undefined | null): string {
 return String(raw ?? '').replace(/\D/g, '').slice(0, 2)
}

/** 时间字段钳制并补零：空 → '00'；hour 0–23，minute/second 0–59 */
export function clampTimeField(raw: string | number | undefined | null, max: number): string {
 const digits = sanitizeTimeField(raw)
 const n = digits === '' ? 0 : Math.min(max, Math.max(0, Number(digits)))
 return pad(n)
}

/** 时间段个数：minute 2，second 3，'' 0 */
export function calendarTimeLength(mode: CalendarTimeMode | string | undefined): number {
 return mode === 'second' ? 3 : mode === 'minute' ? 2 : 0
}

/** 规范化时间段：逐段钳制补零，缺失段补 '00'，按 mode 截取 */
export function normalizeTimeParts(parts: (string | number)[], mode: CalendarTimeMode | string | undefined): string[] {
 const len = calendarTimeLength(mode)
 return Array.from({ length: len }, (_, i) => clampTimeField(parts[i], i === 0 ? 23 : 59))
}

/** 打开弹层时的时间草稿：value 带合法时间部分则取之，否则取当前本地时间（精确到分，秒为 00） */
export function initialTimeParts(value: string | undefined | null, mode: CalendarTimeMode | string | undefined, now: Date = new Date()): string[] {
 const { time } = splitDateTime(value)
 if (/^\d{1,2}:\d{1,2}(?::\d{1,2})?$/.test(time)) return normalizeTimeParts(time.split(':'), mode)
 return normalizeTimeParts([now.getHours(), now.getMinutes(), 0], mode)
}

/** 组合输出值：无时间模式只返回日期；有时间模式返回 'YYYY-MM-DD HH:mm[:ss]' */
export function joinDateTime(date: string, parts: (string | number)[], mode: CalendarTimeMode | string | undefined): string {
 if (!date) return ''
 const len = calendarTimeLength(mode)
 return len ? `${date} ${normalizeTimeParts(parts, mode).join(':')}` : date
}

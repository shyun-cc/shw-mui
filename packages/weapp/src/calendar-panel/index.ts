import {
  WEEKDAY_LABELS, calendarWeekdays, clampCalendarNav, calendarNavAvailable, canNavigateCalendar, buildCells, initialNav, navDrill, navNext, navPick, navPrev, navTitle,
  decorateCalendarDay, type CalendarDayInfo, type CalendarDay, type CalendarCellView, type CalendarNavState, type YearMonth,
} from '../core/index'

interface Priv { nav: CalendarNavState; lastDateMonth?: YearMonth }

Component({
  options: { virtualHost: true, styleIsolation: 'apply-shared', multipleSlots: true },
  externalClasses: ['custom-class'],
  properties: {
    readonly: Boolean, firstDayOfWeek: { type: Number, value: 1 }, disableDrill: Boolean,
    month: { type: null, value: null },
    selected: { type: String, value: '' },
    rangeStart: { type: String, value: '' },
    rangeEnd: { type: String, value: '' },
    minDate: { type: String, value: '' },
    maxDate: { type: String, value: '' },
    dayInfo: { type: Object, value: {} },
    rangeStartText: String, rangeEndText: String,
  },
  data: { prevDisabled: false, nextDisabled: false, weekdays: WEEKDAY_LABELS, mode: 'date', title: '', cells: [] as CalendarDay[] },
  observers: {
    'minDate, maxDate, disableDrill'() { const self = this as unknown as Priv; if (self.nav) { self.nav = clampCalendarNav({ ...self.nav, mode: 'date' }, this.properties); self.lastDateMonth = { ...self.nav.ym }; this.render() } },
    month(m: YearMonth | null) {
      const self = this as unknown as Priv
      if (m && self.nav) { self.nav = clampCalendarNav({ ...self.nav, mode: 'date', ym: m }, this.properties); self.lastDateMonth = { ...self.nav.ym }; this.render() }
    },
    'selected, rangeStart, rangeEnd, firstDayOfWeek, dayInfo, rangeStartText, rangeEndText'() { if ((this as unknown as Priv).nav) this.render() },
  },
  lifetimes: {
    attached() { this.reset(this.data.selected || this.data.rangeStart) },
  },
  methods: {
    /** 重置到指定日期所在月（外层打开弹层时调用） */
    reset(focus: string) {
      const s = initialNav(focus)
      const m = this.data.month as YearMonth | null
      ;(this as unknown as Priv).nav = clampCalendarNav(m ? { ...s, ym: m } : s, this.properties)
      ;(this as unknown as Priv).lastDateMonth = { ...(this as unknown as Priv).nav.ym }
      this.render()
    },

    formatCell(cell: CalendarCellView, dateMode: boolean) { return decorateCalendarDay(cell, dateMode ? (this.properties.dayInfo as Record<string, CalendarDayInfo>)[String(cell.value)] : {}, dateMode ? this.properties : {}) },
    isDateDisabled(date: string) { const cell = buildCells(initialNav(date), this.properties).find(cell => cell.value === date); return !cell || this.formatCell(cell, true).disabled },
    render() {
      const nav = (this as unknown as Priv).nav
      const d = this.data
      this.setData({
        mode: nav.mode, title: navTitle(nav), weekdays: calendarWeekdays(this.properties.firstDayOfWeek), prevDisabled: !canNavigateCalendar(nav, -1, this.properties), nextDisabled: !canNavigateCalendar(nav, 1, this.properties),
        cells: buildCells(nav, { selected: d.selected, rangeStart: d.rangeStart, rangeEnd: d.rangeEnd, minDate: d.minDate, maxDate: d.maxDate, firstDayOfWeek: d.firstDayOfWeek }).map(cell => this.formatCell(cell, nav.mode === 'date')),
      })
    },
    go(next: CalendarNavState) { if (!calendarNavAvailable(next, this.properties)) return; const self = this as unknown as Priv; self.nav = next; this.render(); if (next.mode === 'date' && (next.ym.year !== self.lastDateMonth?.year || next.ym.month !== self.lastDateMonth?.month)) { self.lastDateMonth = { ...next.ym }; this.triggerEvent('monthChange', { ...next.ym }) } },
    prev() { if (this.data.prevDisabled) return; this.go(navPrev((this as unknown as Priv).nav)) },
    next() { if (this.data.nextDisabled) return; this.go(navNext((this as unknown as Priv).nav)) },
    drill() { if (this.properties.disableDrill) return; this.go(navDrill((this as unknown as Priv).nav)) },
    onCell(e: WechatMiniprogram.TouchEvent) {
      const cell = this.data.cells[e.currentTarget.dataset.index as number]
      const nav = (this as unknown as Priv).nav
      if (!cell || cell.disabled) return
      if (nav.mode === 'date') { if (!this.properties.readonly) this.triggerEvent('select', String(cell.value)) }
      else this.go(navPick(nav, Number(cell.value)))
    },
  },
})

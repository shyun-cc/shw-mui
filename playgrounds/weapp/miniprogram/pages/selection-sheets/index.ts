import { BASIC_OPTIONS, DETAIL_OPTIONS, GRID_OPTIONS, committedText, switchValue, type DemoValue } from '../../common/selection-sheet-demo'
import { themedPage } from '../../common/theme-page'
type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
themedPage({
  modeOptions: [{ value: 0, label: '单选' }, { value: 1, label: '多选' }],
  basicOptions: BASIC_OPTIONS, detailOptions: DETAIL_OPTIONS, gridOptions: GRID_OPTIONS,
  basicValue: 'recommended', detailValue: 'standard', gridValue: 'a', emptyValue: [],
  basicResult: '推荐选项', detailResult: '标准选项', gridResult: '选项 A',
  basicMultiple: false, detailMultiple: false, gridMultiple: false,
  basicShow: false, detailShow: false, gridShow: false, emptyShow: false,
}, {
  onOpen(this: Inst, e: WechatMiniprogram.CustomEvent) {
    this.setData({ [`${e.currentTarget.dataset.key}Show`]: true })
  },
  onMode(this: Inst, e: WechatMiniprogram.CustomEvent) {
    const key = e.currentTarget.dataset.key as string
    const multiple = Number(e.detail) === 1
    const value = switchValue(this.data[`${key}Value`] as DemoValue, multiple)
    this.setData({ [`${key}Multiple`]: multiple, [`${key}Value`]: value, [`${key}Result`]: committedText(value, this.data[`${key}Options`]) })
  },
  onChange(this: Inst, e: WechatMiniprogram.CustomEvent<{ value: DemoValue }>) {
    const key = e.currentTarget.dataset.key as string
    this.setData({ [`${key}Value`]: e.detail.value, [`${key}Result`]: committedText(e.detail.value, this.data[`${key}Options`] || []) })
  },
})

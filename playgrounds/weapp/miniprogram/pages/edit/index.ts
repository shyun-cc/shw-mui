import { REGION_DEMO } from '../../common/region-demo'
import { themedPage } from '../../common/theme-page'
import { BRANDS, BUILDINGS, LANDLORDS, fetchLandlords } from '../../common/mock'

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>
const { showToast } = require('../../shw-mui/feedback/api') as { showToast(o: { title: string; icon?: string }): void }

// 新增/编辑页：集中展示全部表单组件的标准外观（结构与 H5 新增编辑页一致）。
themedPage(
  {
    editing: false, keyboard: '', photos: [{ url: '/images/preview-1.png' }, { url: '/images/preview-2.png' }] as { url: string }[],
    brands: BRANDS,
    signingChannel: 'electronic',
    signingChannels: [{ value: 'electronic', label: '腾讯电子签' }, { value: 'paper', label: '线下纸质' }],
    facilities: ['电梯', '停车场', '直饮水', '快递柜', '门禁', '洗衣房', '公共厨房'].map((name, i) => ({ id: `f${i}`, name })),
    enabledOptions: [{ value: 1, label: '启用' }, { value: 0, label: '禁用' }],
    rules: { name: [{ required: true, message: '请输入楼栋名称' }], phone: [{ required: true, message: '请输入联系电话' }, { pattern: '^1\\d{10}$', message: '手机号格式不正确' }] },
    form: {
      name: '', code: '', phone: '', code2: '', address: '', region: '', landlord: null as number | null, brand: null as number | null,
      built: '', delivery: '', deliverySecond: '', period: { start: '', end: '' }, month: '', readAt: '', price: '', idcard: '',
      facilities: ['f1'] as string[], enabled: 0,
    },
  },
  {
    onLoad(this: Inst, query: Record<string, string | undefined>) {
      const b = BUILDINGS.find((x) => String(x.id) === query.id)
      if (b) {
        const landlord = LANDLORDS.find((l) => l.name === b.landlord)
        this.setData({
          editing: true,
          form: { ...this.data.form, name: b.name, code: b.code, address: b.address, enabled: b.status === 1 ? 1 : 0,
            landlord: landlord?.id ?? null, phone: landlord?.phone ?? '', brand: BRANDS.find((x) => x.name === b.brand)?.id ?? null },
        })
      }
    },
    onReady(this: Inst) {
      // 完整地址库留在 JS，不经页面 data / 组件 properties 传递。
      ;(this.selectComponent('#regionPicker') as unknown as { setRegions(regions: typeof REGION_DEMO): void }).setRegions(REGION_DEMO)
      ;(this.selectComponent('#landlord') as unknown as { setFetchFn(f: unknown): void }).setFetchFn(fetchLandlords)
    },
    onSigningChannel(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ signingChannel: e.detail }) },
    onRegion(this: Inst, e: WechatMiniprogram.CustomEvent<{ value: string }>) { this.setData({ 'form.region': e.detail.value }) },
    onInput(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: String(e.detail) }) },
    onValue(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: e.detail }) },
    onFacilities(this: Inst, e: WechatMiniprogram.CustomEvent<{ values: (string | number)[] }>) { this.setData({ 'form.facilities': e.detail.values }) },
    onPick(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const item = e.detail as { id: number } | null
      this.setData({ [`form.${e.currentTarget.dataset.key}`]: item ? item.id : null })
    },
    onSendCode(this: Inst) {
      ;(this.selectComponent('#codeButton') as unknown as { start(): void }).start()
      showToast({ title: '验证码已发送', icon: 'none' })
    },
    openKeyboard(this: Inst, e: WechatMiniprogram.TouchEvent) { this.setData({ keyboard: e.currentTarget.dataset.target }) },
    closeKeyboard(this: Inst) { this.setData({ keyboard: '' }) },
    onKeyboard(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ [`form.${e.currentTarget.dataset.key}`]: String(e.detail) }) },
    onSelect(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const files = (e.detail as { files?: { url?: string; tempFilePath?: string }[] }).files ?? (e.detail as unknown as { url: string }[])
      const added = (Array.isArray(files) ? files : []).map((f) => ({ url: (f as { url?: string; tempFilePath?: string }).url ?? (f as { tempFilePath?: string }).tempFilePath ?? '' }))
      this.setData({ photos: [...this.data.photos, ...added].slice(0, 3) })
    },
    onDelete(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const { index } = e.detail as { index: number }
      this.setData({ photos: this.data.photos.filter((_: unknown, i: number) => i !== index) })
    },
    async submit(this: Inst) {
      const errors = await (this.selectComponent('#form') as unknown as { validate(): Promise<unknown[]> }).validate()
      if (!errors.length) showToast({ title: '已保存（演示）', icon: 'success' })
    },
  },
)

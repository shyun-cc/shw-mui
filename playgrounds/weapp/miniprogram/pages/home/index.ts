import { themedPage } from '../../common/theme-page'
import type { PlaygroundApp } from '../../app'

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>

// 工作台：外观切换（三套色调 × 浅色/暗黑）+ 入口宫格（结构与 H5 工作台一致）。
themedPage(
  {
    tone: 'orange', mode: 'light',
    tones: [{ value: 'orange', label: '标准橙' }, { value: 'blue', label: '商务蓝' }, { value: 'green', label: '清新绿' }],
    modes: [{ value: 'light', label: '浅色' }, { value: 'dark', label: '暗黑' }],
    groups: [
      { title: '组件演示', items: [{ text: 'Switch 开关', mark: '', icon: 'filter', url: '/pages/switch/index' }, { text: '公共图标', mark: '图', url: '/pages/icons/index' }, { text: '多选选择器', mark: '选', url: '/pages/multi-pickers/index' }, { text: 'Checkbox 列表', mark: '', icon: 'list-checks', url: '/pages/checkbox-list/index' }, { text: '选择面板', mark: '选', url: '/pages/selection-sheets/index' }] },
      {
        title: '房源管理',
        items: [
          { text: '楼栋管理', mark: '楼', url: '/pages/list/index' },
          { text: '新增楼栋', mark: '增', url: '/pages/edit/index' },
          { text: '楼栋详情', mark: '详', url: '/pages/detail/index?id=3' },
          { text: '编辑楼栋', mark: '编', url: '/pages/edit/index?id=3' },
        ],
      },
    ],
  },
  {
    onShow(this: Inst) {
      const { tone, mode } = getApp<PlaygroundApp>().globalData
      this.setData({ tone, mode })
    },
    apply(this: Inst, tone: string, mode: string) {
      const app = getApp<PlaygroundApp>()
      app.setTheme(tone, mode)
      this.setData({ tone, mode, themeStyle: app.themeStyle() })
    },
    onTone(this: Inst, e: WechatMiniprogram.CustomEvent) { (this as unknown as { apply(t: string, m: string): void }).apply(String(e.detail), this.data.mode) },
    onMode(this: Inst, e: WechatMiniprogram.CustomEvent) { (this as unknown as { apply(t: string, m: string): void }).apply(this.data.tone, String(e.detail)) },
    open(this: Inst, e: WechatMiniprogram.CustomEvent) {
      const url = (e.currentTarget.dataset as { url: string }).url
      if (url) wx.navigateTo({ url })
    },
  },
)

import type { MoreMenuItem } from '@shwkj/shw-mui-core'
import { themedPage } from '../../common/theme-page'
import { BUILDINGS } from '../../common/mock'

type Inst = WechatMiniprogram.Page.Instance<WechatMiniprogram.IAnyObject, WechatMiniprogram.IAnyObject>

const { showToast } = require('../../shw-mui/feedback/api') as { showToast(o: { title: string; icon?: string }): void }
const moreMenuItems: MoreMenuItem[] = [
  { name: 0, text: '编辑', icon: 'edit' },
  { name: 'copy', text: '复制', icon: 'copy' },
  { name: 'delete', text: '删除', icon: 'trash', type: 'danger' },
]

// 详情页：分组信息 + 药丸页签 + 折叠面板 + 底部操作按钮与确认弹窗（结构与 H5 详情页一致）。
themedPage(
  {
    moreMenuItems,
    detail: BUILDINGS[0], tab: 'floors', opened: '6F', dialog: false,
    tabs: [{ value: 'floors', label: '楼层房间' }, { value: 'records', label: '操作记录' }],
    floors: [] as { name: string; rooms: number; list: string[] }[],
  },
  {
    onLoad(this: Inst, query: Record<string, string | undefined>) {
      const detail = BUILDINGS.find((b) => String(b.id) === query.id) ?? BUILDINGS[0]
      const floors = Array.from({ length: detail.floors }, (_, i) => {
        const n = detail.floors - i
        return { name: `${n}F`, rooms: 3, list: [1, 2, 3].map((r) => `${n}0${r} 室`) }
      })
      this.setData({ detail, floors, opened: floors[0]?.name ?? '' })
    },
    onMoreMenuSelect(this: Inst, e: WechatMiniprogram.CustomEvent<{ index: number; item: MoreMenuItem }>) {
      const { index, item } = e.detail
      showToast({ title: `选中：${item.text}（index=${index}，name=${item.name}）`, icon: 'none' })
    },
    onMoreMenuCancel(this: Inst, e: WechatMiniprogram.CustomEvent<{ reason: 'button' | 'overlay' }>) {
      showToast({ title: e.detail.reason === 'button' ? '已点击取消' : '已点击遮罩取消', icon: 'none' })
    },
    onTab(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ tab: e.detail }) },
    onOpen(this: Inst, e: WechatMiniprogram.CustomEvent) { this.setData({ opened: e.detail }) },
    toEdit(this: Inst) { wx.navigateTo({ url: `/pages/edit/index?id=${this.data.detail.id}` }) },
    openDialog(this: Inst) { this.setData({ dialog: true }) },
    closeDialog(this: Inst) { this.setData({ dialog: false }) },
  },
)
